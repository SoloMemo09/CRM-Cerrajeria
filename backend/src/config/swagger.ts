const errorResponse = {
  description: 'Error de la API',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorRespuesta' },
    },
  },
};

const jsonBody = (schema: Record<string, unknown>) => ({
  required: true,
  content: {
    'application/json': {
      schema,
    },
  },
});

const jsonResponse = (description: string, schema: Record<string, unknown>) => ({
  description,
  content: {
    'application/json': {
      schema,
    },
  },
});

const bearer = [{ bearerAuth: [] }];

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Cerrajería ALBA API',
    version: '1.0.0',
    description:
      'API REST de la tienda y el panel de gestión de Cerrajería ALBA. Usa JWT propios (access + refresh), RBAC y pagos simulados sin almacenar datos de tarjeta.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Desarrollo local' }],
  tags: [
    { name: 'Salud' },
    { name: 'Autenticación' },
    { name: 'Usuarios' },
    { name: 'Catálogo' },
    { name: 'Ventas' },
    { name: 'Envíos' },
    { name: 'Pagos' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Salud'],
        summary: 'Estado del servicio',
        responses: {
          200: jsonResponse('Servicio operativo', {
            type: 'object',
            properties: { status: { type: 'string', example: 'ok' } },
          }),
        },
      },
    },
    '/api/registro': {
      post: {
        tags: ['Autenticación'],
        summary: 'Registra un cliente nuevo',
        requestBody: jsonBody({ $ref: '#/components/schemas/RegistroInput' }),
        responses: {
          201: jsonResponse('Cliente registrado', {
            allOf: [
              { $ref: '#/components/schemas/RespuestaExito' },
              {
                type: 'object',
                properties: { usuario: { $ref: '#/components/schemas/UsuarioPublico' } },
              },
            ],
          }),
          400: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Inicia sesión y emite access y refresh tokens',
        requestBody: jsonBody({ $ref: '#/components/schemas/LoginInput' }),
        responses: {
          200: jsonResponse('Sesión iniciada', { $ref: '#/components/schemas/SesionRespuesta' }),
          400: errorResponse,
          401: errorResponse,
        },
      },
    },
    '/api/refresh': {
      post: {
        tags: ['Autenticación'],
        summary: 'Rota el refresh token y emite nuevos tokens',
        requestBody: jsonBody({
          type: 'object',
          required: ['refreshToken'],
          properties: { refreshToken: { type: 'string' } },
        }),
        responses: {
          200: jsonResponse('Tokens renovados', { $ref: '#/components/schemas/SesionRespuesta' }),
          401: errorResponse,
        },
      },
    },
    '/api/logout': {
      post: {
        tags: ['Autenticación'],
        summary: 'Revoca un refresh token',
        requestBody: jsonBody({
          type: 'object',
          required: ['refreshToken'],
          properties: { refreshToken: { type: 'string' } },
        }),
        responses: {
          200: jsonResponse('Sesión cerrada', { $ref: '#/components/schemas/RespuestaExito' }),
          401: errorResponse,
        },
      },
    },
    '/api/usuarios': {
      get: {
        tags: ['Usuarios'],
        summary: 'Lista usuarios (Administrador)',
        security: bearer,
        responses: {
          200: jsonResponse('Usuarios registrados', {
            type: 'array',
            items: { $ref: '#/components/schemas/UsuarioPublico' },
          }),
          401: errorResponse,
          403: errorResponse,
        },
      },
      post: {
        tags: ['Usuarios'],
        summary: 'Crea un usuario (Administrador)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/CrearUsuarioInput' }),
        responses: {
          201: jsonResponse('Usuario creado', {
            allOf: [
              { $ref: '#/components/schemas/RespuestaExito' },
              { $ref: '#/components/schemas/UsuarioPublico' },
            ],
          }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/usuarios/{id}': {
      parameters: [{ $ref: '#/components/parameters/Id' }],
      put: {
        tags: ['Usuarios'],
        summary: 'Actualiza un usuario (Administrador)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/ActualizarUsuarioInput' }),
        responses: {
          200: jsonResponse('Usuario actualizado', { $ref: '#/components/schemas/UsuarioPublico' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
      delete: {
        tags: ['Usuarios'],
        summary: 'Elimina un usuario (Administrador)',
        security: bearer,
        responses: {
          200: jsonResponse('Usuario eliminado', { $ref: '#/components/schemas/RespuestaExito' }),
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
    },
    '/api/categorias': {
      get: {
        tags: ['Catálogo'],
        summary: 'Lista categorías públicamente',
        responses: {
          200: jsonResponse('Categorías', {
            type: 'array',
            items: { $ref: '#/components/schemas/Categoria' },
          }),
        },
      },
      post: {
        tags: ['Catálogo'],
        summary: 'Crea una categoría (Administrador)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/NombreCategoriaInput' }),
        responses: {
          201: jsonResponse('Categoría creada', { $ref: '#/components/schemas/Categoria' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/categorias/{id}': {
      parameters: [{ $ref: '#/components/parameters/Id' }],
      put: {
        tags: ['Catálogo'],
        summary: 'Actualiza una categoría (Administrador)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/NombreCategoriaInput' }),
        responses: {
          200: jsonResponse('Categoría actualizada', { $ref: '#/components/schemas/Categoria' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
      delete: {
        tags: ['Catálogo'],
        summary: 'Elimina una categoría sin productos (Administrador)',
        security: bearer,
        responses: {
          200: jsonResponse('Categoría eliminada', { $ref: '#/components/schemas/RespuestaExito' }),
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/proveedores': {
      get: {
        tags: ['Catálogo'],
        summary: 'Lista proveedores (staff o Proveedor)',
        security: bearer,
        responses: {
          200: jsonResponse('Proveedores', {
            type: 'array',
            items: { $ref: '#/components/schemas/Proveedor' },
          }),
          401: errorResponse,
          403: errorResponse,
        },
      },
      post: {
        tags: ['Catálogo'],
        summary: 'Crea un proveedor (Administrador o Empleado)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/ProveedorInput' }),
        responses: {
          201: jsonResponse('Proveedor creado', { $ref: '#/components/schemas/Proveedor' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/proveedores/{id}': {
      parameters: [{ $ref: '#/components/parameters/Id' }],
      put: {
        tags: ['Catálogo'],
        summary: 'Actualiza un proveedor (Administrador o Empleado)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/ProveedorInput' }),
        responses: {
          200: jsonResponse('Proveedor actualizado', { $ref: '#/components/schemas/Proveedor' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
      delete: {
        tags: ['Catálogo'],
        summary: 'Elimina un proveedor sin productos (Administrador o Empleado)',
        security: bearer,
        responses: {
          200: jsonResponse('Proveedor eliminado', { $ref: '#/components/schemas/RespuestaExito' }),
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/productos': {
      get: {
        tags: ['Catálogo'],
        summary: 'Lista productos públicamente con categoría y proveedor',
        responses: {
          200: jsonResponse('Productos', {
            type: 'array',
            items: { $ref: '#/components/schemas/Producto' },
          }),
        },
      },
      post: {
        tags: ['Catálogo'],
        summary: 'Crea un producto (Administrador, Empleado o Proveedor)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/ProductoInput' }),
        responses: {
          201: jsonResponse('Producto creado', { $ref: '#/components/schemas/Producto' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
        },
      },
    },
    '/api/productos/{id}': {
      parameters: [{ $ref: '#/components/parameters/Id' }],
      put: {
        tags: ['Catálogo'],
        summary: 'Actualiza un producto (Administrador, Empleado o Proveedor)',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/ProductoInput' }),
        responses: {
          200: jsonResponse('Producto actualizado', { $ref: '#/components/schemas/Producto' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
      delete: {
        tags: ['Catálogo'],
        summary: 'Elimina un producto sin pedidos asociados',
        security: bearer,
        responses: {
          200: jsonResponse('Producto eliminado', { $ref: '#/components/schemas/RespuestaExito' }),
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/ventas': {
      post: {
        tags: ['Ventas'],
        summary: 'Registra una venta transaccional tomando precios y stock del servidor',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/VentaInput' }),
        responses: {
          201: jsonResponse('Venta registrada', {
            allOf: [
              { $ref: '#/components/schemas/RespuestaExito' },
              {
                type: 'object',
                required: ['id_pedido', 'total'],
                properties: {
                  id_pedido: { type: 'integer', example: 1 },
                  total: { type: 'number', example: 21 },
                },
              },
            ],
          }),
          400: errorResponse,
          401: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
    '/api/historial': {
      get: {
        tags: ['Ventas'],
        summary: 'Historial global para staff o propio para clientes',
        security: bearer,
        responses: {
          200: jsonResponse('Pedidos con envío', {
            type: 'array',
            items: { $ref: '#/components/schemas/PedidoHistorial' },
          }),
          401: errorResponse,
        },
      },
    },
    '/api/historial/{id_usuario}': {
      get: {
        tags: ['Ventas'],
        summary: 'Historial de un usuario (propio o staff autorizado)',
        security: bearer,
        parameters: [{ $ref: '#/components/parameters/IdUsuario' }],
        responses: {
          200: jsonResponse('Pedidos del usuario', {
            type: 'array',
            items: { $ref: '#/components/schemas/PedidoHistorial' },
          }),
          401: errorResponse,
          403: errorResponse,
        },
      },
    },
    '/api/ultimo-pedido/{id_usuario}': {
      get: {
        tags: ['Ventas'],
        summary: 'Último pedido de un usuario (propio o staff autorizado)',
        security: bearer,
        parameters: [{ $ref: '#/components/parameters/IdUsuario' }],
        responses: {
          200: jsonResponse('Último pedido', {
            type: 'object',
            properties: { id_pedido: { type: 'integer' } },
          }),
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
    },
    '/api/envios/{id_envio}': {
      put: {
        tags: ['Envíos'],
        summary: 'Actualiza estado del envío y del pedido (Administrador, Empleado o Ventas)',
        security: bearer,
        parameters: [{ $ref: '#/components/parameters/IdEnvio' }],
        requestBody: jsonBody({
          type: 'object',
          required: ['estado_envio'],
          additionalProperties: false,
          properties: {
            estado_envio: {
              type: 'string',
              enum: ['Pendiente', 'Enviado', 'Entregado'],
            },
          },
        }),
        responses: {
          200: jsonResponse('Estado actualizado', { $ref: '#/components/schemas/RespuestaExito' }),
          400: errorResponse,
          401: errorResponse,
          403: errorResponse,
          404: errorResponse,
        },
      },
    },
    '/api/pagos': {
      post: {
        tags: ['Pagos'],
        summary: 'Registra un pago simulado del pedido (rechaza datos de tarjeta)',
        description:
          'El monto se toma del pedido del servidor. Cualquier campo como tarjeta, cvv o fecha_vencimiento es rechazado.',
        security: bearer,
        requestBody: jsonBody({ $ref: '#/components/schemas/PagoInput' }),
        responses: {
          201: jsonResponse('Pago simulado registrado', { $ref: '#/components/schemas/Pago' }),
          400: errorResponse,
          401: errorResponse,
          404: errorResponse,
          409: errorResponse,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    parameters: {
      Id: {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'integer', minimum: 1 },
      },
      IdUsuario: {
        name: 'id_usuario',
        in: 'path',
        required: true,
        schema: { type: 'integer', minimum: 1 },
      },
      IdEnvio: {
        name: 'id_envio',
        in: 'path',
        required: true,
        schema: { type: 'integer', minimum: 1 },
      },
    },
    schemas: {
      ErrorRespuesta: {
        type: 'object',
        required: ['exito', 'mensaje'],
        properties: {
          exito: { type: 'boolean', example: false },
          mensaje: { type: 'string', example: 'Datos inválidos' },
          detalles: {},
        },
      },
      RespuestaExito: {
        type: 'object',
        required: ['exito'],
        properties: {
          exito: { type: 'boolean', example: true },
          mensaje: { type: 'string' },
        },
      },
      Rol: {
        type: 'string',
        enum: ['Administrador', 'Empleado', 'Ventas', 'Proveedor', 'Cliente'],
      },
      UsuarioPublico: {
        type: 'object',
        properties: {
          id_usuario: { type: 'integer' },
          nombre: { type: 'string' },
          apellido: { type: 'string', nullable: true },
          correo: { type: 'string', format: 'email' },
          telefono: { type: 'string', nullable: true },
          direccion: { type: 'string', nullable: true },
          tipo_usuario: { $ref: '#/components/schemas/Rol' },
        },
      },
      AuthTokens: {
        type: 'object',
        required: ['accessToken', 'refreshToken'],
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
        },
      },
      RegistroInput: {
        type: 'object',
        required: ['nombre', 'correo', 'contrasena'],
        additionalProperties: false,
        properties: {
          nombre: { type: 'string', minLength: 1, maxLength: 100 },
          correo: { type: 'string', format: 'email', maxLength: 150 },
          contrasena: { type: 'string', minLength: 8, maxLength: 72 },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['correo', 'contrasena'],
        additionalProperties: false,
        properties: {
          correo: { type: 'string', format: 'email' },
          contrasena: { type: 'string' },
        },
      },
      SesionRespuesta: {
        type: 'object',
        required: ['exito', 'usuario', 'tokens'],
        properties: {
          exito: { type: 'boolean' },
          usuario: { $ref: '#/components/schemas/UsuarioPublico' },
          tokens: { $ref: '#/components/schemas/AuthTokens' },
        },
      },
      CrearUsuarioInput: {
        type: 'object',
        required: [
          'nombre',
          'apellido',
          'correo',
          'telefono',
          'direccion',
          'tipo_usuario',
          'password',
        ],
        additionalProperties: false,
        properties: {
          nombre: { type: 'string', maxLength: 100 },
          apellido: { type: 'string', maxLength: 100 },
          correo: { type: 'string', format: 'email', maxLength: 150 },
          telefono: { type: 'string', maxLength: 30 },
          direccion: { type: 'string', maxLength: 255 },
          tipo_usuario: { $ref: '#/components/schemas/Rol' },
          password: { type: 'string', minLength: 8, maxLength: 72 },
        },
      },
      ActualizarUsuarioInput: {
        type: 'object',
        required: ['nombre', 'apellido', 'correo', 'telefono', 'direccion', 'tipo_usuario'],
        additionalProperties: false,
        properties: {
          nombre: { type: 'string', maxLength: 100 },
          apellido: { type: 'string', maxLength: 100 },
          correo: { type: 'string', format: 'email', maxLength: 150 },
          telefono: { type: 'string', maxLength: 30 },
          direccion: { type: 'string', maxLength: 255 },
          tipo_usuario: { $ref: '#/components/schemas/Rol' },
        },
      },
      Categoria: {
        type: 'object',
        properties: {
          id_categoria: { type: 'integer' },
          nombre: { type: 'string' },
        },
      },
      NombreCategoriaInput: {
        type: 'object',
        required: ['nombre'],
        additionalProperties: false,
        properties: { nombre: { type: 'string', minLength: 1, maxLength: 80 } },
      },
      Proveedor: {
        type: 'object',
        properties: {
          id_proveedor: { type: 'integer' },
          nombre: { type: 'string' },
          correo: { type: 'string', format: 'email' },
          telefono: { type: 'string' },
        },
      },
      ProveedorInput: {
        type: 'object',
        required: ['nombre', 'correo', 'telefono'],
        additionalProperties: false,
        properties: {
          nombre: { type: 'string', minLength: 1, maxLength: 120 },
          correo: { type: 'string', format: 'email', maxLength: 150 },
          telefono: { type: 'string', minLength: 1, maxLength: 30 },
        },
      },
      Producto: {
        type: 'object',
        properties: {
          id_producto: { type: 'integer' },
          nombre: { type: 'string' },
          descripcion: { type: 'string' },
          precio: { type: 'number', minimum: 0 },
          cantidad_stock: { type: 'integer', minimum: 0 },
          id_categoria: { type: 'integer' },
          id_proveedor: { type: 'integer' },
          categoria: { type: 'string' },
          proveedor: { type: 'string' },
        },
      },
      ProductoInput: {
        type: 'object',
        required: [
          'nombre',
          'descripcion',
          'precio',
          'cantidad_stock',
          'id_categoria',
          'id_proveedor',
        ],
        additionalProperties: false,
        properties: {
          nombre: { type: 'string', minLength: 1, maxLength: 120 },
          descripcion: { type: 'string', minLength: 1, maxLength: 2000 },
          precio: { type: 'number', minimum: 0 },
          cantidad_stock: { type: 'integer', minimum: 0 },
          id_categoria: { type: 'integer', minimum: 1 },
          id_proveedor: { type: 'integer', minimum: 1 },
        },
      },
      VentaInput: {
        type: 'object',
        required: ['direccion_envio', 'carrito'],
        properties: {
          direccion_envio: { type: 'string', minLength: 1, maxLength: 255 },
          carrito: {
            type: 'array',
            minItems: 1,
            maxItems: 100,
            items: {
              type: 'object',
              required: ['id_producto', 'cantidad'],
              properties: {
                id_producto: { type: 'integer', minimum: 1 },
                cantidad: { type: 'integer', minimum: 1, maximum: 10000 },
              },
            },
          },
        },
      },
      PedidoHistorial: {
        type: 'object',
        properties: {
          id_pedido: { type: 'integer' },
          fecha_pedido: { type: 'string', format: 'date-time' },
          estado_pedido: { type: 'string', enum: ['Pendiente', 'Enviado', 'Entregado'] },
          total: { type: 'number' },
          nombre_usuario: { type: 'string' },
          id_envio: { type: 'integer', nullable: true },
          direccion_envio: { type: 'string', nullable: true },
          estado_envio: { type: 'string', nullable: true },
        },
      },
      PagoInput: {
        type: 'object',
        required: ['id_pedido', 'metodo_pago'],
        additionalProperties: false,
        properties: {
          id_pedido: { type: 'integer', minimum: 1 },
          metodo_pago: {
            type: 'string',
            enum: ['Tarjeta simulada', 'Transferencia simulada', 'Efectivo en tienda'],
          },
          referencia: { type: 'string', maxLength: 100 },
        },
      },
      Pago: {
        type: 'object',
        properties: {
          id_pago: { type: 'integer' },
          id_pedido: { type: 'integer' },
          id_usuario: { type: 'integer' },
          metodo_pago: { type: 'string' },
          referencia: { type: 'string', nullable: true },
          monto: { type: 'number' },
        },
      },
    },
  },
};
