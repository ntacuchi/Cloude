# A) Pasos a ejecutar localmente

Este proyecto conecta tu **BD SQL Server** (según `proy_cloud.sql`) con una **API REST** para que tus páginas HTML puedan leer/escribir datos.

## 1) Requisitos
- Node.js 18+
- SQL Server (local o en red). Si usas Docker:
  ```bash
  docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=TuPassw0rd!" -p 1433:1433 --name mssql -d mcr.microsoft.com/mssql/server:2022-latest
  ```

## 2) Importar tu base de datos
El archivo `Cloud_BD.sql` usa sintaxis de **SQL Server**. Ábrelo en SQL Server Management Studio (SSMS) o Azure Data Studio y ejecútalo. Dicho archivo se encuentra en la carpeta "database".
> Asegúrate de que crea la BD `Cloud_BD` y las tablas: `usuario`, `tipo_categoria`, `productos`, etc.

## 3) Configuración
Copia `.env.example` a `.env` y completa credenciales:
```
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=TuPassw0rd!
DB_NAME=Cloud_BD
DB_ENCRYPT=true
APP_PORT=3000
```

## 4) Instalar y correr
Redirigirse mediante el comando cmd (Es una carpeta dentro del proyecto Cloude):
```bash
cd .\Cloude_backend\
```
Posteriormente en la ruta ejecutada previamente. Hacer los siguientes comando:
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
Acceder a la ruta de `login_registro_form.html`. Seria ejecutando la siguiente ruta:
```bash
http://localhost:3000/html/login_registro_form.html
```
---
<br><br><br>

# B) Pasos a ejecutar en la nube

## 1) Requisitos
Tener Azure Data Studio y colocar las credenciales.
```
CONNECTION TYPE
INPUT TYPE
SERVER
AUTHENTICATION TYPE
DATABASE
SERVER GROUP
```

## 2) Importar la base de datos
El archivo `Cloud_BD.sql` usa sintaxis de **SQL Server**. Ábrelo en Azure Data Studio y ejecútalo. Dicho archivo se encuentra en la carpeta "database".
> Asegúrate de que crea la BD `Cloud_BD` y las tablas: `usuario`, `tipo_categoria`, `productos`, etc.

## 3) Configuración

- Paso 1:
Crear un AppService y configurarlo

- Paso 2:
Crear una BD, posteriormente se debe ingresar las credenciales de usuario, contraseña y despues la creación dará un link para poder usarlo para las credenciales de Azure Data Studio.

- Paso 3:
En AppService, en `Centro de implementación` se sube el archivo .zip de la carpeta `Cloude_backend`y en Variables de entorno se debe de colocar los datos del Azure Data Studio. 

- Paso 4:
En panel principal entrar al link que aparece para poder verificar.
