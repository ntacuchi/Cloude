# Cloude – Backend Node.js + SQL Server

Este proyecto conecta tu **BD SQL Server** (según `proy_cloud.sql`) con una **API REST** para que tus páginas HTML puedan leer/escribir datos.

## 1) Requisitos
- Node.js 18+
- SQL Server (local o en red). Si usas Docker:
  ```bash
  docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=TuPassw0rd!" -p 1433:1433 --name mssql -d mcr.microsoft.com/mssql/server:2022-latest
  ```

## 2) Importar tu base de datos
El archivo `proy_cloud.sql` usa sintaxis de **SQL Server**. Ábrelo en SQL Server Management Studio (SSMS) o Azure Data Studio y ejecútalo.
> Asegúrate de que crea la BD `proy_cloud` y las tablas: `usuario`, `tipo_categoria`, `productos`, etc.

## 3) Configuración
Copia `.env.example` a `.env` y completa credenciales:
```
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=TuPassw0rd!
DB_NAME=proy_cloud
DB_ENCRYPT=true
APP_PORT=3000
```

## 4) Instalar y correr
```bash
npm install
npm run dev
# API en http://localhost:3000
```

### Endpoints principales
- `POST /api/registro` — crea usuario (campos: nombre, apellido, usuario, correo, genero?, contrasena)
- `POST /api/login` — login sencillo (usuario, contrasena) *(para producción, hashear con bcrypt)*
- `GET /api/productos` — lista productos (con categoría y creador)
- `POST /api/productos` — crea producto
- `PUT /api/productos/:id` — actualiza
- `DELETE /api/productos/:id` — elimina

## 5) Conectar tus páginas HTML
Incluye `public/gestion_api.js` en tus páginas (o copialo a tu carpeta) y llama a las funciones:
```html
<script type="module">
  import { apiListarProductos, apiCrearProducto } from "./gestion_api.js";
  async function cargar(){
    const productos = await apiListarProductos();
    console.log(productos);
  }
  cargar();
</script>
```

Si tu HTML ya gestiona productos en memoria, cambia las funciones de **guardar/listar** para usar la API.

## 6) Seguridad y producción
- Usa **hash de contraseñas** (bcrypt).
- Agrega **JWT** si necesitas sesiones.
- Configura **CORS** al dominio de tu web.
- En producción, ejecuta con **PM2** y proxy **Nginx**.

---

Cualquier duda, dime en qué hosting lo vas a subir y lo dejo listo (scripts, Nginx, PM2, SSL).
