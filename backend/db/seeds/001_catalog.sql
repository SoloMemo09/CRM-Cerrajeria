INSERT INTO categorias (nombre) VALUES
  ('ALBA'),
  ('Alta seguridad'),
  ('Automotriz'),
  ('Carcasas'),
  ('Chips'),
  ('Controles'),
  ('Forjas'),
  ('Identificadores'),
  ('JMA')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO proveedores (nombre, correo, telefono) VALUES
  ('ALBA Seguridad', 'contacto@alba.example', '9997372705'),
  ('JMA', 'ventas@jma.example', '9991234567'),
  ('Automotriz del Sureste', 'proveeduria@automotriz.example', '9997654321')
ON CONFLICT (correo) DO NOTHING;

INSERT INTO productos (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
SELECT 'Chip ID48', 'Chip transponder ID48 para llave automotriz', 185.00, 25,
  c.id_categoria, p.id_proveedor
FROM categorias c
JOIN proveedores p ON p.nombre = 'JMA'
WHERE c.nombre = 'Chips'
  AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Chip ID48');

INSERT INTO productos (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
SELECT 'Carcasa de Spark', 'Carcasa de control remoto para Chevrolet Spark', 240.00, 12,
  c.id_categoria, p.id_proveedor
FROM categorias c
JOIN proveedores p ON p.nombre = 'Automotriz del Sureste'
WHERE c.nombre = 'Carcasas'
  AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Carcasa de Spark');

INSERT INTO productos (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
SELECT 'Control C-35', 'Control remoto codificable de tres botones', 390.00, 10,
  c.id_categoria, p.id_proveedor
FROM categorias c
JOIN proveedores p ON p.nombre = 'JMA'
WHERE c.nombre = 'Controles'
  AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Control C-35');

INSERT INTO productos (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
SELECT 'Forja convencional', 'Forja de repuesto para cerradura residencial', 95.00, 30,
  c.id_categoria, p.id_proveedor
FROM categorias c
JOIN proveedores p ON p.nombre = 'ALBA Seguridad'
WHERE c.nombre = 'Forjas'
  AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Forja convencional');

INSERT INTO productos (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
SELECT 'Identificador de anillo', 'Identificador metálico para llaves', 35.00, 60,
  c.id_categoria, p.id_proveedor
FROM categorias c
JOIN proveedores p ON p.nombre = 'ALBA Seguridad'
WHERE c.nombre = 'Identificadores'
  AND NOT EXISTS (SELECT 1 FROM productos WHERE nombre = 'Identificador de anillo');
