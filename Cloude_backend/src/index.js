// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { getPool, sql } from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// (opcional) servir estáticos si tienes /public
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "..", "public")));

// ---------- Salud ----------
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now(), db: process.env.DB_NAME || "Cloud_BD" });
});

// ---------- Registro de usuario ----------
app.post("/api/registro", async (req, res) => {
  const { nombre, apellido, usuario, correo, genero, contrasena } = req.body;

  if (!nombre || !apellido || !usuario || !correo || !contrasena) {
    return res
      .status(400)
      .json({ error: "Campos obligatorios: nombre, apellido, usuario, correo, contrasena" });
  }

  try {
    const pool = await getPool();

    // (opcional) validar duplicados antes para mensaje más claro
    const dup = await pool
      .request()
      .input("usuario", sql.NVarChar(50), usuario)
      .input("correo", sql.NVarChar(100), correo)
      .query(`
        SELECT TOP 1 1 AS x 
        FROM dbo.usuario 
        WHERE usuario = @usuario OR correo = @correo
      `);
    if (dup.recordset.length) {
      return res.status(409).json({ error: "Usuario o correo ya registrado" });
    }

    const result = await pool
      .request()
      .input("nombre", sql.NVarChar(50), nombre)
      .input("apellido", sql.NVarChar(50), apellido)
      .input("usuario", sql.NVarChar(50), usuario)
      .input("correo", sql.NVarChar(100), correo)
      .input("genero", sql.NVarChar(20), genero || null)
      .input("password", sql.NVarChar(255), contrasena) // En prod: usa hash (bcrypt)
      .input("id_tipo_usuario", sql.Int, 2) // forzar cliente
      .query(`
        INSERT INTO dbo.usuario (nombre, apellido, usuario, correo, genero, password, id_tipo_usuario)
        VALUES (@nombre, @apellido, @usuario, @correo, @genero, @password, @id_tipo_usuario);
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS id_usuario;
      `);

    return res.status(201).json({ id_usuario: result.recordset[0].id_usuario });
  } catch (e) {
    console.error("Registro error:", e);
    if (e && (e.number === 2627 || e.number === 2601)) {
      return res.status(409).json({ error: "Usuario o correo ya registrado" });
    }
    return res.status(500).json({ error: "Error en el servidor" });
  }
});

// ---------- Login ----------
app.post("/api/login", async (req, res) => {
  const { usuario, contrasena } = req.body;
  if (!usuario || !contrasena) {
    return res.status(400).json({ error: "Faltan credenciales" });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("usuario", sql.NVarChar(50), usuario)
      .query(`
        SELECT TOP 1 id_usuario, usuario, nombre, apellido, password, id_tipo_usuario
        FROM dbo.usuario
        WHERE usuario = @usuario
      `);

    const row = result.recordset[0];
    // En producción: usar bcrypt.compare(contrasena, row.password)
    if (!row || row.password !== contrasena) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    return res.json({
      ok: true,
      id_usuario: row.id_usuario,
      usuario: row.usuario,
      nombre: row.nombre,
      apellido: row.apellido,
      id_tipo_usuario: row.id_tipo_usuario
    });
  } catch (e) {
    console.error("Login error:", e);
    return res.status(500).json({ error: "Error en el servidor" });
  }
});

// ---------- Categorías ----------
app.get("/api/categorias", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT id_categoria, nombre, descripcion
      FROM dbo.tipo_categoria
      ORDER BY nombre
    `);
    return res.json(result.recordset);
  } catch (e) {
    console.error("Categorias error:", e);
    return res.status(500).json({ error: "Error al listar categorías" });
  }
});

// ---------- Productos ----------
app.get("/api/productos", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        p.codigo,
        p.id_categoria AS id_categoria,
        p.nombre,
        p.descripcion,
        p.precio,
        p.stock,
        p.imagen,
        c.nombre AS categoria,
        u.usuario AS creado_por
      FROM dbo.producto p
      JOIN dbo.tipo_categoria c ON c.id_categoria = p.id_categoria
      JOIN dbo.usuario u ON u.id_usuario = p.id_usuario
      ORDER BY p.codigo DESC
    `);
    return res.json(result.recordset);
  } catch (e) {
    console.error("Productos error:", e);
    return res.status(500).json({ error: "Error al listar productos" });
  }
});

// Crear producto (codigo es IDENTITY)
app.post("/api/productos", async (req, res) => {
  const { nombre, descripcion, precio, stock, id_categoria, imagen, id_usuario } = req.body;

  if (!nombre || precio === undefined || stock === undefined || !id_categoria || !id_usuario) {
    return res.status(400).json({
      error: "Campos obligatorios: nombre, precio, stock, id_categoria, id_usuario"
    });
  }
  if (isNaN(precio) || isNaN(stock)) {
    return res.status(400).json({ error: "Precio y stock deben ser numéricos" });
  }

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("nombre", sql.NVarChar(100), nombre)
      .input("descripcion", sql.NVarChar(300), descripcion || null)
      .input("precio", sql.Decimal(10, 2), precio)
      .input("stock", sql.Int, stock)
      .input("id_categoria", sql.Int, id_categoria)
      .input("imagen", sql.NVarChar(255), imagen || "")
      .input("id_usuario", sql.Int, id_usuario)
      .query(`
        INSERT INTO dbo.producto 
          (nombre, descripcion, precio, stock, id_categoria, imagen, id_usuario)
        VALUES 
          (@nombre, @descripcion, @precio, @stock, @id_categoria, @imagen, @id_usuario);
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS codigo;
      `);

    return res.status(201).json({ ok: true, codigo: result.recordset[0].codigo });
  } catch (e) {
    console.error("Crear producto error:", e);
    return res.status(500).json({ error: "Error al crear producto: " + e.message });
  }
});

// Actualizar producto
app.put("/api/productos/:codigo", async (req, res) => {
  const codigo = Number(req.params.codigo);
  const { nombre, descripcion, precio, stock, id_categoria, imagen } = req.body;

  if (!Number.isInteger(codigo)) {
    return res.status(400).json({ error: "Código inválido" });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("codigo", sql.Int, codigo)
      .input("nombre", sql.NVarChar(100), nombre)
      .input("descripcion", sql.NVarChar(300), descripcion || null)
      .input("precio", sql.Decimal(10, 2), precio)
      .input("stock", sql.Int, stock)
      .input("id_categoria", sql.Int, id_categoria)
      .input("imagen", sql.NVarChar(255), imagen || null)
      .query(`
        UPDATE dbo.producto SET
          nombre=@nombre,
          descripcion=@descripcion,
          precio=@precio,
          stock=@stock,
          id_categoria=@id_categoria,
          imagen=@imagen
        WHERE codigo=@codigo;
        SELECT @@ROWCOUNT AS filas;
      `);

    const filas = result.recordset[0]?.filas ?? 0;
    if (!filas) return res.status(404).json({ error: "Producto no encontrado" });
    return res.json({ ok: true });
  } catch (e) {
    console.error("Actualizar producto error:", e);
    return res.status(500).json({ error: "Error al actualizar producto" });
  }
});

// Eliminar producto
app.delete("/api/productos/:codigo", async (req, res) => {
  const codigo = Number(req.params.codigo);
  if (!Number.isInteger(codigo)) {
    return res.status(400).json({ error: "Código inválido" });
  }
  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("codigo", sql.Int, codigo)
      .query(`
        DELETE FROM dbo.producto WHERE codigo=@codigo;
        SELECT @@ROWCOUNT AS filas;
      `);

    const filas = result.recordset[0]?.filas ?? 0;
    if (!filas) return res.status(404).json({ error: "Producto no encontrado" });
    return res.json({ ok: true });
  } catch (e) {
    console.error("Eliminar producto error:", e);
    return res.status(500).json({ error: "Error al eliminar producto" });
  }
});

// ---------- Ventas ----------
app.get("/api/ventas", async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        v.id_venta,
        v.id_usuario,
        v.fecha_venta,
        v.total,
        v.metodo_pago,
        v.estado,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_usuario
      FROM dbo.venta v
      JOIN dbo.usuario u ON v.id_usuario = u.id_usuario
      ORDER BY v.fecha_venta DESC
    `);
    return res.json(result.recordset);
  } catch (e) {
    console.error("Listar ventas error:", e);
    return res.status(500).json({ error: "Error al listar ventas" });
  }
});

app.get("/api/ventas/:id_venta/detalle", async (req, res) => {
  const id_venta = Number(req.params.id_venta);
  if (!Number.isInteger(id_venta)) {
    return res.status(400).json({ error: "id_venta inválido" });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id_venta", sql.Int, id_venta)
      .query(`
        SELECT 
          dv.id_detalle,
          dv.id_venta,
          dv.codigo_producto,
          dv.cantidad,
          dv.precio_unitario AS precio,
          dv.subtotal,
          p.nombre AS nombre_producto,
          p.imagen
        FROM dbo.detalle_venta dv
        JOIN dbo.producto p ON dv.codigo_producto = p.codigo
        WHERE dv.id_venta = @id_venta
        ORDER BY dv.id_detalle
      `);
    return res.json(result.recordset);
  } catch (e) {
    console.error("Detalle venta error:", e);
    return res.status(500).json({ error: "Error al obtener detalle de venta" });
  }
});

app.put("/api/ventas/:id_venta", async (req, res) => {
  const id_venta = Number(req.params.id_venta);
  const { metodo_pago, estado } = req.body;

  if (!Number.isInteger(id_venta)) {
    return res.status(400).json({ error: "id_venta inválido" });
  }
  if (!metodo_pago || !estado) {
    return res.status(400).json({ error: "Se requiere metodo_pago y estado" });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("id_venta", sql.Int, id_venta)
      .input("metodo_pago", sql.NVarChar(50), metodo_pago)
      .input("estado", sql.NVarChar(50), estado)
      .query(`
        UPDATE dbo.venta
        SET metodo_pago = @metodo_pago, estado = @estado
        WHERE id_venta = @id_venta;
        SELECT @@ROWCOUNT AS filas;
      `);

    const filas = result.recordset[0]?.filas ?? 0;
    if (!filas) return res.status(404).json({ error: "Venta no encontrada" });
    return res.json({ ok: true });
  } catch (e) {
    console.error("Actualizar venta error:", e);
    return res.status(500).json({ error: "Error al actualizar venta" });
  }
});

app.delete("/api/ventas/:id_venta", async (req, res) => {
  const id_venta = Number(req.params.id_venta);
  if (!Number.isInteger(id_venta)) {
    return res.status(400).json({ error: "id_venta inválido" });
  }

  try {
    const pool = await getPool();

    // eliminar detalles primero (FK)
    await pool.request().input("id_venta", sql.Int, id_venta)
      .query(`DELETE FROM dbo.detalle_venta WHERE id_venta = @id_venta`);

    const result = await pool
      .request()
      .input("id_venta", sql.Int, id_venta)
      .query(`
        DELETE FROM dbo.venta WHERE id_venta = @id_venta;
        SELECT @@ROWCOUNT AS filas;
      `);

    const filas = result.recordset[0]?.filas ?? 0;
    if (!filas) return res.status(404).json({ error: "Venta no encontrada" });
    return res.json({ ok: true });
  } catch (e) {
    console.error("Eliminar venta error:", e);
    return res.status(500).json({ error: "Error al eliminar venta" });
  }
});

// ---------- Server ----------
const PORT = Number(process.env.APP_PORT || 3000);
app.listen(PORT, () => {
  console.log(`🚀 API levantada en http://localhost:${PORT}`);
});
