-- Si existe la base de datos, eliminarla
-- Ejecutar en master
IF EXISTS (SELECT name FROM sys.databases WHERE name = N'proy_cloud')
BEGIN
    ALTER DATABASE Cloud_BD SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE Cloud_BD;
END
GO

-- Crear la base de datos
CREATE DATABASE Cloud_BD;
GO

-- Usar la base de datos
USE Cloud_BD;
GO

/********************************************/
--TABLAS

-- Tabla tipo_usuario
CREATE TABLE tipo_usuario (
    id_tipo_usuario INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(150)
);
GO

-- Tabla usuario
CREATE TABLE usuario (
    id_usuario INT IDENTITY(1,1) PRIMARY KEY, -- autoincremento
    nombre NVARCHAR(50) NOT NULL,
    apellido NVARCHAR(50) NOT NULL,
    usuario NVARCHAR(50) NOT NULL UNIQUE,  -- nombre de usuario único
    correo NVARCHAR(100) NOT NULL UNIQUE, -- correo único
    genero NVARCHAR(20),
    password NVARCHAR(255) NOT NULL,       -- almacenar hash recomendado
    id_tipo_usuario INT NOT NULL,          -- relación con tipo_usuario
    FOREIGN KEY (id_tipo_usuario) REFERENCES tipo_usuario(id_tipo_usuario)
);
GO

-- Tabla tipo_categoria
CREATE TABLE tipo_categoria (
    id_categoria INT IDENTITY(1,1) PRIMARY KEY, -- autoincremento
    nombre NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(200)
);
GO

-- Tabla producto
CREATE TABLE producto (
    codigo INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    descripcion NVARCHAR(300),
    id_categoria INT NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL,
    imagen NVARCHAR(255),
    id_usuario INT NOT NULL,
    fecha_registro DATETIME DEFAULT GETDATE(),     -- fecha de creación automática
    fecha_ultima_edicion DATETIME NULL,            -- se actualiza cuando se edite el producto
    FOREIGN KEY (id_categoria) REFERENCES tipo_categoria(id_categoria),
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
);
GO

/* Tabla venta */
CREATE TABLE venta (
    id_venta INT IDENTITY(1,1) PRIMARY KEY,
    id_usuario INT NOT NULL,                
    fecha_venta DATETIME DEFAULT GETDATE(),
    total DECIMAL(10,2) NOT NULL,           -- Total de la venta
    metodo_pago NVARCHAR(50) NULL,          -- Efectivo, tarjeta.
    estado NVARCHAR(50) DEFAULT 'Completado', -- Estado: Completado, Reembolsado.
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
);
GO

/* Tabla detalle_venta */
CREATE TABLE detalle_venta (
    id_detalle INT IDENTITY(1,1) PRIMARY KEY,
    id_venta INT NOT NULL,
    codigo_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal AS (cantidad * precio_unitario) PERSISTED, -- subtotal calculado automáticamente
    FOREIGN KEY (id_venta) REFERENCES venta(id_venta),
    FOREIGN KEY (codigo_producto) REFERENCES producto(codigo)
);
GO

/********************************************/
--DATOS

-- Tabla tipo_usuario
INSERT INTO tipo_usuario (nombre, descripcion)
VALUES
('Administrador', 'Usuario con acceso total al sistema, puede gestionar usuarios, productos y categorías'),
('Cliente', 'Usuario regular que puede visualizar y comprar productos');
GO


-- Tabla usuario
INSERT INTO usuario (nombre, apellido, usuario, correo, genero, password,id_tipo_usuario)
VALUES 
('Carlos', 'Ramírez', 'admin', 'admin@example.com', 'Masculino', '123456', '1'),
('María', 'López', 'marial', 'maria.lopez@example.com', 'Femenino', '123456', '2'),
('José', 'Torres', 'joset', 'jose.torres@example.com', 'Masculino', '123456', '2'),
('Ana', 'Fernández', 'anaf', 'ana.fernandez@example.com', 'Femenino', '123456', '2'),
('Luis', 'Gómez', 'luisg', 'luis.gomez@example.com', 'Masculino', '123456', '2');
GO

--categoria
INSERT INTO tipo_categoria (nombre, descripcion)
VALUES
('Electrónica', 'Dispositivos y accesorios electrónicos como celulares, tablets, laptops'),
('Ropa', 'Prendas de vestir para hombre, mujer y niños'),
('Calzado', 'Zapatos deportivos, casuales y formales'),
('Hogar', 'Productos para el hogar y decoración'),
('Alimentos', 'Comida envasada, snacks y bebidas'),
('Salud y Belleza', 'Productos de cuidado personal y cosméticos'),
('Deportes', 'Accesorios y artículos deportivos'),
('Juguetes', 'Juguetes y juegos para todas las edades'),
('Electrodomésticos', 'Electrodomésticos grandes y pequeños'),
('Libros', 'Libros físicos y digitales de distintos géneros');
GO

--productos
INSERT INTO producto (nombre, descripcion, id_categoria, precio, stock, imagen, id_usuario, fecha_registro, fecha_ultima_edicion)
VALUES
('Smartphone Samsung Galaxy A15', 'Celular con pantalla Super AMOLED de 6.5", 128GB y cámara triple.', 1, 799.00, 20, 'https://rymportatiles.com.pe/cdn/shop/files/Celular-Samsung-Galaxy-A15.png?v=1736276326&width=1214', 1, GETDATE(), NULL),
('Laptop Lenovo IdeaPad 3', 'Laptop 15.6” Ryzen 5, 8GB RAM y SSD 512GB.', 1, 1899.00, 12, 'https://oechsle.vteximg.com.br/arquivos/ids/17883850/image-a6147134b8be437b8bf25d7df18536d2.jpg?v=638507994811700000', 2, GETDATE(), NULL),
('Polo Deportivo Adidas Aeroready', 'Polo de entrenamiento transpirable con tecnología Aeroready.', 2, 119.00, 35, 'https://d3fvqmu2193zmz.cloudfront.net/items_2/uid_commerces.1/uid_items_2.FDBE1U441K01/500x500/63D02E207DC16.webp', 3, GETDATE(), NULL),
('Zapatillas Nike Revolution 6', 'Zapatillas de running ligeras y cómodas para entrenamiento diario.', 3, 279.00, 28, 'https://rimage.ripley.com.pe/home.ripley/Attachment/WOP/1/2084309303848/full_image-2084309303848.jpg', 4, GETDATE(), NULL),
('Set de Sábanas Cannon Queen', 'Juego de sábanas de algodón 300 hilos para cama Queen.', 4, 159.90, 22, 'https://media.falabella.com/falabellaPE/143150247_02/w=800,h=800,fit=pad', 5, GETDATE(), NULL),
('Galletas Oreo 6 Pack', 'Paquete de galletas Oreo clásicas de 6 unidades.', 5, 10.50, 60, 'https://media.falabella.com/tottusPE/40482350_1/w=1500,h=1500,fit=pad', 1, GETDATE(), NULL),
('Shampoo Pantene Pro-V Hidratación', 'Shampoo de 400ml con fórmula nutritiva Pro-V.', 6, 18.90, 45, 'https://metroio.vtexassets.com/arquivos/ids/551088-800-auto?v=638653129150800000&width=800&height=auto&aspect=true', 2, GETDATE(), NULL),
('Balón de Fútbol Puma Orbita', 'Balón de entrenamiento tamaño 5 con diseño resistente.', 7, 95.00, 40, 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,e_sharpen:95,w_2000,h_2000/global/084699/01/fnd/PER/fmt/png/Pelota-de-f%C3%BAtbol-PUMA-Orbita-Ultimate-PL-Brilliance-FIFA%C2%AE-Quality-Pro', 3, GETDATE(), NULL),
('Muñeca Barbie Dreamtopia', 'Muñeca con vestido de princesa y accesorios brillantes.', 8, 79.00, 35, 'https://m.media-amazon.com/images/I/71k-71C5uwL._AC_SL1500_.jpg', 4, GETDATE(), NULL),
('Refrigeradora Samsung RT29', 'Refrigeradora No Frost de 300L con tecnología Digital Inverter.', 9, 2299.00, 10, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSI8BGueAZCFcyyGGbtyK00_W_qGJK8Z4h5cA&s', 5, GETDATE(), NULL),
('Libro: Cien Años de Soledad', 'Edición conmemorativa de la obra de Gabriel García Márquez.', 10, 65.00, 80, 'https://5epub.com/images/covers/2024/February/65ddd6493235d/9788497592208.jpg', 1, GETDATE(), NULL),
('Audífonos Bluetooth Sony WH-CH520', 'Audífonos inalámbricos con batería de hasta 50 horas.', 1, 349.00, 25, 'https://sony.scene7.com/is/image/sonyglobalsolutions/wh-ch520_Primary_image?%24primaryshotPreset%24&fmt=pjpeg&resMode=bisharp&wid=360', 2, GETDATE(), NULL),
('Casaca Columbia Arcadia II', 'Casaca impermeable con tecnología Omni-Tech.', 2, 399.00, 18, 'https://rimage.ripley.com.pe/home.ripley/Attachment/MKP/5034/PMP20000855267/full_image-2.png', 3, GETDATE(), NULL),
('Microondas LG NeoChef 25L', 'Microondas con pantalla LED y tecnología Smart Inverter.', 9, 549.00, 15, 'https://www.lg.com/content/dam/channel/wcms/pe/images/microondas/ms2536gis_bbkglpr_espr_pe_c/new-gallery/DZ-1.jpg/jcr:content/renditions/thum-1600x1062.jpeg?w=800', 4, GETDATE(), NULL),
('Mancuernas Hexagonales 10KG', 'Par de mancuernas recubiertas en caucho.', 7, 220.00, 30, 'https://promart.vteximg.com.br/arquivos/ids/5907530/imageUrl_2.jpg?v=637895506844070000', 5, GETDATE(), NULL);
GO


-- INSERTAR VENTAS
INSERT INTO venta (id_usuario, total, metodo_pago, estado)
VALUES
(2, 1217.00, 'Tarjeta', 'Completado'),  -- Venta 1
(3, 703.00, 'Efectivo', 'Completado'),  -- Venta 2
(4, 1423.00, 'Tarjeta', 'Completado'),  -- Venta 3
(5, 329.00, 'Transferencia', 'Completado'), -- Venta 4
(1, 2707.00, 'Tarjeta', 'Completado');  -- Venta 5
GO

-- INSERTAR DETALLES DE CADA VENTA

-- VENTA 1: (id_venta = 1)
INSERT INTO detalle_venta (id_venta, codigo_producto, cantidad, precio_unitario)
VALUES
(1, 1, 1, 799.00),   -- Smartphone Samsung Galaxy A15
(1, 6, 3, 10.50),    -- Galletas Oreo 6 Pack
(1, 11, 1, 65.00);   -- Libro: Cien Años de Soledad

-- VENTA 2: (id_venta = 2)
INSERT INTO detalle_venta (id_venta, codigo_producto, cantidad, precio_unitario)
VALUES
(2, 3, 2, 119.00),   -- Polo Deportivo Adidas
(2, 8, 1, 95.00),    -- Balón de Fútbol Puma
(2, 10, 1, 229.00);  -- Refrigeradora Samsung RT29 (oferta parcial)

-- VENTA 3: (id_venta = 3)
INSERT INTO detalle_venta (id_venta, codigo_producto, cantidad, precio_unitario)
VALUES
(3, 4, 2, 279.00),   -- Zapatillas Nike Revolution 6
(3, 7, 3, 18.90),    -- Shampoo Pantene Pro-V
(3, 13, 1, 399.00);  -- Casaca Columbia Arcadia II

-- VENTA 4: (id_venta = 4)
INSERT INTO detalle_venta (id_venta, codigo_producto, cantidad, precio_unitario)
VALUES
(4, 5, 1, 159.90),   -- Set de Sábanas Cannon
(4, 9, 2, 79.00),    -- Muñeca Barbie Dreamtopia
(4, 6, 3, 10.50);    -- Galletas Oreo

-- VENTA 5: (id_venta = 5)
INSERT INTO detalle_venta (id_venta, codigo_producto, cantidad, precio_unitario)
VALUES
(5, 2, 1, 1899.00),  -- Laptop Lenovo IdeaPad 3
(5, 12, 1, 349.00),  -- Audífonos Bluetooth Sony WH-CH520
(5, 15, 2, 220.00);  -- Mancuernas Hexagonales 10KG
GO
