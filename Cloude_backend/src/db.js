// src/db.js
import sql from "mssql";

/**
 * Configuración de conexión (lee .env)
 * Requerido en Azure SQL: options.encrypt = true
 */
const config = {
  server: process.env.DB_SERVER,                         // p.ej. angelo-server.database.windows.net
  port: Number(process.env.DB_PORT || 1433),
  user: process.env.DB_USER,                             // p.ej. app_user o database
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "Cloud_BD",
  options: {
    encrypt: (process.env.DB_ENCRYPT || "true").toLowerCase() === "true",
    trustServerCertificate: false
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
};

let poolPromise = null;

/** Obtiene (y reutiliza) el pool de conexiones */
export async function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect(config).then(p => {
      console.log("✅ Conectado a SQL:", config.server);
      return p;
    }).catch(err => {
      poolPromise = null; // si falla, permite reintentar en el próximo llamado
      console.error("❌ Error conectando a SQL:", err.message);
      throw err;
    });
  }
  return poolPromise;
}

/**
 * Ejecuta una consulta con parámetros seguros
 * params: [{ name:'id', type: sql.Int, value: 1 }, ...]
 */
export async function query(text, params = []) {
  const pool = await getPool();
  const req = pool.request();
  for (const p of params) req.input(p.name, p.type, p.value);
  return req.query(text);
}

/** Helper de transacción (callback recibe 'txRequest' ya ligado a la tx) */
export async function withTransaction(fn) {
  const pool = await getPool();
  const tx = new sql.Transaction(pool);
  await tx.begin();
  try {
    const txRequest = new sql.Request(tx);
    const result = await fn(txRequest, sql); // tu lógica dentro de la tx
    await tx.commit();
    return result;
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

export { sql };
