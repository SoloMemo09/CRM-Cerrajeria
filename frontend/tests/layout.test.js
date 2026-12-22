import { describe, expect, it } from 'vitest';
import {
  navigationForRole,
  renderFooter,
  renderHeader,
  renderSidebar,
} from '../js/lib/layout.js';

describe('layout templates', () => {
  it('renders the storefront header with navigation and optional search', () => {
    const base = renderHeader();
    expect(base).toContain('class="promo"');
    expect(base).toContain('Cerrajería <strong>ALBA</strong>');
    expect(base).toContain('href="index.html"');
    expect(base).toContain('href="carrito.html"');
    expect(base).toContain('href="historial.html"');
    expect(base).toContain('href="login.html"');
    expect(base).not.toContain('id="buscar-input"');
    expect(base).not.toContain('onclick');
    expect(base).not.toContain('style=');

    const active = renderHeader({ search: true, active: 'index' });
    expect(active).toContain('id="buscar-input"');
    expect(active).toContain('aria-current="page"');
  });

  it('renders full and simple footers', () => {
    const full = renderFooter({ full: true });
    expect(full).toContain('Tienda de seguridad');
    expect(full).toContain('footer-column');

    const simple = renderFooter();
    expect(simple).toContain('Cerrajería ALBA');
    expect(simple).toContain('href="index.html"');
    expect(simple).not.toContain('footer-column');
  });

  it('limits sidebar navigation according to the role', () => {
    expect(navigationForRole('Administrador').map((item) => item.key)).toEqual([
      'dashboard',
      'inventario',
      'usuarios',
      'pedidos',
      'proveedores',
      'categorias',
    ]);
    expect(navigationForRole('Empleado').map((item) => item.key)).toEqual([
      'editar-productos',
      'pedidos',
    ]);
    expect(navigationForRole('Proveedor').map((item) => item.key)).toEqual(['producto', 'pedidos']);
    expect(navigationForRole('Ventas').map((item) => item.key)).toEqual(['productos', 'pedidos']);
    expect(navigationForRole('Cliente')).toEqual([]);
  });

  it('renders role-aware sidebars without leaking other role links', () => {
    const admin = renderSidebar('Administrador', 'inventario');
    expect(admin).toContain('Admin ALBA');
    expect(admin).toContain('Alta-productos.html');
    expect(admin).toContain('class="active"');
    expect(admin).toContain('gestionar_usuarios.html');

    const proveedor = renderSidebar('Proveedor', 'producto');
    expect(proveedor).toContain('Proveedor ALBA');
    expect(proveedor).toContain('Alta-productos.html');
    expect(proveedor).toContain('historial.html');
    expect(proveedor).not.toContain('gestionar_usuarios.html');
    expect(proveedor).not.toContain('categorias.html');

    const ventas = renderSidebar('Ventas', 'productos');
    expect(ventas).toContain('Ventas ALBA');
    expect(ventas).toContain('stock.html');
    expect(ventas).not.toContain('gestionar_usuarios.html');

    const cliente = renderSidebar('Cliente', 'dashboard');
    expect(cliente).not.toContain('Alta-productos.html');
    expect(cliente).not.toContain('gestionar_usuarios.html');
  });
});
