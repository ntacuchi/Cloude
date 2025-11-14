// Reemplaza BASE_URL si sirves el backend en otro host/puerto
const BASE_URL = window.API_BASE_URL || "http://localhost:3000";

// ========== AUTENTICACIÓN ==========
export async function apiLogin(usuario, contrasena){
  const r = await fetch(`${BASE_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, contrasena })
  });
  if(!r.ok) throw new Error((await r.json()).error || "Error de login");
  return r.json();
}

export async function apiRegistro(datos){
  const r = await fetch(`${BASE_URL}/api/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  });
  if(!r.ok) throw new Error((await r.json()).error || "Error de registro");
  return r.json();
}

// ========== CATEGORÍAS ==========
export async function apiListarCategorias(){
  const r = await fetch(`${BASE_URL}/api/categorias`);
  if(!r.ok) throw new Error("No se pudo listar categorías");
  return r.json();
}

// ========== PRODUCTOS ==========
export async function apiListarProductos(){
  const r = await fetch(`${BASE_URL}/api/productos`);
  if(!r.ok) throw new Error("No se pudo listar productos");
  return r.json();
}

export async function apiCrearProducto(p){
  const r = await fetch(`${BASE_URL}/api/productos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p)
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al crear" }));
    throw new Error(err.error || "No se pudo crear producto");
  }
  return r.json();
}

export async function apiActualizarProducto(codigo, p){
  const r = await fetch(`${BASE_URL}/api/productos/${codigo}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p)
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al actualizar" }));
    throw new Error(err.error || "No se pudo actualizar producto");
  }
  return r.json();
}

export async function apiEliminarProducto(codigo){
  const r = await fetch(`${BASE_URL}/api/productos/${codigo}`, { 
    method: "DELETE" 
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al eliminar" }));
    throw new Error(err.error || "No se pudo eliminar producto");
  }
  return r.json();
}

// ========== VENTAS ==========
export async function apiListarVentas(){
  const r = await fetch(`${BASE_URL}/api/ventas`);
  if(!r.ok) throw new Error("No se pudo listar ventas");
  return r.json();
}

export async function apiObtenerDetalleVenta(id_venta){
  const r = await fetch(`${BASE_URL}/api/ventas/${id_venta}/detalle`);
  if(!r.ok) throw new Error("No se pudo obtener detalle de venta");
  return r.json();
}

export async function apiActualizarVenta(id_venta, data){
  const r = await fetch(`${BASE_URL}/api/ventas/${id_venta}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al actualizar" }));
    throw new Error(err.error || "No se pudo actualizar venta");
  }
  return r.json();
}

export async function apiEliminarVenta(id_venta){
  const r = await fetch(`${BASE_URL}/api/ventas/${id_venta}`, { 
    method: "DELETE" 
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al eliminar" }));
    throw new Error(err.error || "No se pudo eliminar venta");
  }
  return r.json();
}

export async function apiCrearVenta(venta){
  const r = await fetch(`${BASE_URL}/api/ventas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(venta)
  });
  if(!r.ok){
    const err = await r.json().catch(() => ({ error: "Error al crear" }));
    throw new Error(err.error || "No se pudo crear venta");
  }
  return r.json();
}