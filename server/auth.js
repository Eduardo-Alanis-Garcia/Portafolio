const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

const deriveKey = promisify(scrypt);
// OWASP Password Storage Cheat Sheet, scrypt (128 MiB más la reserva de OpenSSL).
const SCRYPT = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
const MINUTE = 60_000;
const IDLE_LIMIT = 30 * MINUTE;
const SESSION_LIMIT = 8 * 60 * MINUTE;
const MAX_ATTEMPTS = 5;

function token() {
  return randomBytes(32).toString("base64url");
}

function matchesToken(candidate, expected) {
  return typeof candidate === "string" && /^[A-Za-z0-9_-]{43}$/.test(candidate)
    && timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

function failure(status, message) {
  return Object.assign(new Error(message), { status });
}

function createAuth(db, { secure = true } = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      path TEXT NOT NULL,
      activation TEXT,
      salt BLOB,
      password_hash BLOB,
      attempts INTEGER NOT NULL DEFAULT 0,
      retry_at INTEGER NOT NULL DEFAULT 0,
      CHECK ((activation IS NULL AND salt IS NOT NULL AND password_hash IS NOT NULL)
          OR (activation IS NOT NULL AND salt IS NULL AND password_hash IS NULL))
    ) STRICT
  `);
  db.prepare("INSERT OR IGNORE INTO admin_auth (id, path, activation) VALUES (1, ?, ?)")
    .run("/" + token(), token());
  const state = db.prepare("SELECT path, activation FROM admin_auth WHERE id = 1");

  // Reservar el intento antes de scrypt limita también los intentos simultáneos y entre reinicios.
  const reserve = db.prepare(`
    UPDATE admin_auth SET
      attempts = CASE WHEN retry_at <= :now THEN 1 ELSE attempts + 1 END,
      retry_at = CASE WHEN retry_at <= :now THEN :deadline ELSE retry_at END
    WHERE id = 1 AND (attempts < :limit OR retry_at <= :now)
    RETURNING path, activation, salt, password_hash
  `);
  // La ruta cambia al recuperar la cuenta y el secreto se consume en la primera configuración.
  const confirm = db.prepare(`
    UPDATE admin_auth SET salt = ?, password_hash = ?, activation = NULL, attempts = 0, retry_at = 0
    WHERE id = 1 AND path = ? AND activation IS ?
  `);

  const cookieName = secure ? "__Host-ea-session" : "ea-session";
  let session = null;
  let busy = false;

  function setCookie(res, value, seconds) {
    const flags = "Path=/; HttpOnly; SameSite=Strict" + (secure ? "; Secure" : "");
    res.setHeader("Set-Cookie", `${cookieName}=${value}; Max-Age=${seconds}; ${flags}`);
  }

  async function signIn(req, res, credentials) {
    const { password, activation } = credentials ?? {};
    const length = typeof password === "string" && password.isWellFormed() ? [...password].length : 0;
    if (length < 15 || length > 128) {
      throw failure(400, "La contraseña debe tener entre 15 y 128 caracteres.");
    }
    // Un único cálculo a la vez evita que muchas solicitudes agoten la memoria.
    if (busy) throw failure(429, "Ya se está comprobando un acceso. Espera un momento.");
    const now = Date.now();
    const account = reserve.get({ now, deadline: now + MINUTE, limit: MAX_ATTEMPTS });
    if (!account) {
      res.setHeader("Retry-After", "60");
      throw failure(429, "Demasiados intentos. Vuelve a intentarlo en un minuto.");
    }
    if (account.activation !== null && !matchesToken(activation, account.activation)) {
      throw failure(401, "Usa el enlace de activación generado por el servidor.");
    }

    busy = true;
    try {
      const salt = account.salt ?? randomBytes(16);
      const hash = await deriveKey(password, salt, 32, SCRYPT);
      if (account.password_hash && !timingSafeEqual(hash, account.password_hash)) {
        throw failure(401, "La contraseña es incorrecta.");
      }
      if (!confirm.run(salt, hash, account.path, account.activation).changes) {
        throw failure(409, "La configuración de acceso cambió. Abre de nuevo el panel.");
      }
      session = { token: token(), path: account.path, created: Date.now(), lastUse: Date.now() };
      setCookie(res, session.token, SESSION_LIMIT / 1000);
    } finally {
      busy = false;
    }
  }

  function signedIn(req) {
    if (!session) return false;
    const now = Date.now();
    if (now - session.created >= SESSION_LIMIT || now - session.lastUse >= IDLE_LIMIT) {
      session = null;
      return false;
    }
    const cookies = (req.headers.cookie || "").split(";").map(part => part.trim())
      .filter(part => part.startsWith(cookieName + "="));
    if (cookies.length !== 1 || !matchesToken(cookies[0].slice(cookieName.length + 1), session.token)) {
      return false;
    }
    if (session.path !== state.get().path) {
      session = null;
      return false;
    }
    session.lastUse = now;
    return true;
  }

  function signOut(req, res) {
    if (signedIn(req)) session = null;
    setCookie(res, "", 0);
  }

  function reset() {
    db.prepare(`
      UPDATE admin_auth SET path = ?, activation = ?, salt = NULL, password_hash = NULL,
        attempts = 0, retry_at = 0 WHERE id = 1
    `).run("/" + token(), token());
    session = null;
  }

  return {
    get path() { return state.get().path; },
    get activation() { return state.get().activation; },
    signIn,
    signedIn,
    signOut,
    reset
  };
}

module.exports = { createAuth };
