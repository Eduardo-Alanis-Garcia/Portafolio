"use strict";

const { randomUUID } = require("node:crypto");
const { constants, lstatSync, mkdirSync, realpathSync, unlinkSync } = require("node:fs");
const { open, rename, rm, writeFile } = require("node:fs/promises");
const { join } = require("node:path");
const { pipeline } = require("node:stream/promises");

const MiB = 1024 * 1024;
const mediaPrefix = "/media/";
const mediaName = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.([a-z0-9]+)$/;

// Identificamos el contenedor por su cabecera, sin decodificar imágenes ni vídeos.
const formats = {
  jpg: {
    type: "image/jpeg",
    matches: data => data.length >= 4 && data.readUIntBE(0, 3) === 0xffd8ff && data[3] !== 0
  },
  png: {
    type: "image/png",
    matches: data => data.subarray(0, 16).equals(Buffer.from("89504e470d0a1a0a0000000d49484452", "hex"))
  },
  webp: {
    type: "image/webp",
    matches: data => data.toString("latin1", 0, 4) === "RIFF" &&
      /^WEBPVP8[ LX]$/.test(data.toString("latin1", 8, 16))
  },
  mp4: {
    type: "video/mp4",
    matches: data => data.length >= 16 && data.readUInt32BE(0) >= 16 &&
      /^ftyp(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV|dash|cmfc|cmfs)$/.test(data.toString("latin1", 4, 12))
  },
  webm: {
    type: "video/webm",
    // Matroska comparte la firma EBML. Comprobamos también el elemento DocType.
    matches: data => data.length >= 4 && data.readUInt32BE(0) === 0x1a45dfa3 &&
      data.includes(Buffer.from("4282847765626d", "hex"), 4)
  }
};

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function uploadMetadata(req) {
  if (req.method !== "POST") throw httpError(405, "La carga requiere una petición POST.");
  const type = (req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  const extension = Object.keys(formats).find(key => formats[key].type === type);
  if (!extension || (req.headers["content-encoding"] || "identity") !== "identity") {
    throw httpError(415, "Elige una imagen JPEG, PNG o WebP, o un video MP4 o WebM.");
  }

  const length = req.headers["content-length"];
  if (length !== undefined && !/^\d+$/.test(length)) {
    throw httpError(400, "El tamaño declarado del archivo no es válido.");
  }
  const limit = type.startsWith("image/") ? 10 : 100;
  function checkSize(size) {
    if (size > limit * MiB) throw httpError(413, `El archivo supera el límite de ${limit} MiB.`);
  }
  const declared = length === undefined ? null : Number(length);
  if (declared !== null) checkSize(declared);
  return { extension, declared, checkSize };
}

async function* validatedBody(req, { extension, declared, checkSize }) {
  const header = Buffer.alloc(4096);
  let size = 0;

  function verifyHeader() {
    if (!formats[extension].matches(header.subarray(0, size))) {
      throw httpError(415, "El contenido del archivo no coincide con el formato indicado.");
    }
  }

  // Conservar el socket permite contestar incluso si rechazamos la carga a mitad de la lectura.
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    const offset = size;
    size += chunk.length;
    checkSize(size);
    if (offset < header.length) {
      chunk.copy(header, offset);
      if (size >= header.length) verifyHeader();
    }
    yield chunk;
  }
  if (size === 0) throw httpError(400, "El archivo está vacío.");
  if (declared !== null && declared !== size) {
    throw httpError(400, "El tamaño recibido no coincide con el declarado.");
  }
  if (size < header.length) verifyHeader();
}

function byteRange(header, size, res) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if (match && (match[1] || match[2])) {
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
    if (start <= end) return { start, end };
  }
  res.setHeader("Content-Range", `bytes */${size}`);
  throw httpError(416, "El rango solicitado no está disponible.");
}

function createMediaStore(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const root = realpathSync(directory);

  async function receive(req) {
    let temporary;
    try {
      const metadata = uploadMetadata(req);
      const name = `${randomUUID()}.${metadata.extension}`;
      temporary = join(root, `.${name}.part`);
      await writeFile(temporary, validatedBody(req, metadata), { flag: "wx", mode: 0o600 });
      await rename(temporary, join(root, name));
      return mediaPrefix + name;
    } catch (error) {
      req.resume();
      if (temporary && error.code !== "EEXIST") await rm(temporary, { force: true });
      if (req.aborted) throw httpError(400, "Se interrumpió la carga del archivo.");
      throw error;
    }
  }

  function locate(url) {
    if (typeof url !== "string" || !url.startsWith(mediaPrefix)) return null;
    const name = url.slice(mediaPrefix.length);
    const extension = mediaName.exec(name)?.[1];
    if (!Object.hasOwn(formats, extension)) return null;
    const path = join(root, name);
    if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) return null;
    return { path, type: formats[extension].type };
  }

  function exists(url) {
    return Boolean(locate(url));
  }

  function remove(url) {
    const file = locate(url);
    if (!file) return false;
    unlinkSync(file.path);
    return true;
  }

  async function serve(req, res, name) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      throw httpError(405, "Solo se permiten consultas GET y HEAD.");
    }
    const file = locate(mediaPrefix + name);
    if (!file) throw httpError(404, "No se encontró el archivo.");
    const handle = await open(file.path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const { size } = await handle.stat();
      const partial = req.method === "GET" && req.headers.range !== undefined;
      const { start, end } = partial ? byteRange(req.headers.range, size, res) : { start: 0, end: size - 1 };
      res.setHeader("Content-Type", file.type);
      res.setHeader("Content-Length", end - start + 1);
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, no-store");
      if (partial) {
        res.statusCode = 206;
        res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
      }
      if (req.method === "HEAD") return res.end();
      await pipeline(handle.createReadStream({ start, end, autoClose: false }), res);
    } finally {
      await handle.close();
    }
  }

  return { receive, serve, exists, remove };
}

module.exports = { createMediaStore };
