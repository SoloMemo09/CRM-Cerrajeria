CREATE TABLE usuarios (
  id_usuario SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100),
  correo VARCHAR(150) NOT NULL UNIQUE,
  telefono VARCHAR(30),
  direccion VARCHAR(255),
  tipo_usuario VARCHAR(20) NOT NULL DEFAULT 'Cliente'
    CHECK (tipo_usuario IN ('Administrador', 'Empleado', 'Ventas', 'Proveedor', 'Cliente')),
  password_hash TEXT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE refresh_tokens (
  id_refresh_token SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expira_en TIMESTAMPTZ NOT NULL,
  revocado_en TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_refresh_tokens_usuario ON refresh_tokens(id_usuario);

CREATE TABLE categorias (
  id_categoria SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE proveedores (
  id_proveedor SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL
);

CREATE TABLE productos (
  id_producto SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT NOT NULL,
  precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
  cantidad_stock INTEGER NOT NULL CHECK (cantidad_stock >= 0),
  id_categoria INTEGER NOT NULL REFERENCES categorias(id_categoria),
  id_proveedor INTEGER NOT NULL REFERENCES proveedores(id_proveedor),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_productos_categoria ON productos(id_categoria);
CREATE INDEX idx_productos_proveedor ON productos(id_proveedor);

CREATE TABLE pedidos (
  id_pedido SERIAL PRIMARY KEY,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  fecha_pedido TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado_pedido VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
    CHECK (estado_pedido IN ('Pendiente', 'Enviado', 'Entregado')),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0)
);

CREATE INDEX idx_pedidos_usuario ON pedidos(id_usuario);

CREATE TABLE detalles_pedido (
  id_detalle SERIAL PRIMARY KEY,
  id_pedido INTEGER NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  id_producto INTEGER NOT NULL REFERENCES productos(id_producto),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0)
);

CREATE INDEX idx_detalles_pedido ON detalles_pedido(id_pedido);

CREATE TABLE envios (
  id_envio SERIAL PRIMARY KEY,
  id_pedido INTEGER NOT NULL UNIQUE REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  direccion_envio VARCHAR(255) NOT NULL,
  fecha_envio TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado_envio VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
    CHECK (estado_envio IN ('Pendiente', 'Enviado', 'Entregado'))
);

CREATE TABLE pagos (
  id_pago SERIAL PRIMARY KEY,
  id_pedido INTEGER NOT NULL UNIQUE REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario),
  metodo_pago VARCHAR(30) NOT NULL
    CHECK (metodo_pago IN ('Tarjeta simulada', 'Transferencia simulada', 'Efectivo en tienda')),
  referencia VARCHAR(100),
  monto NUMERIC(10, 2) NOT NULL CHECK (monto >= 0),
  fecha_pago TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pagos_usuario ON pagos(id_usuario);
