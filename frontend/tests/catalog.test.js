import { describe, expect, it } from 'vitest';
import { filterProductsByCategory, searchProducts } from '../js/lib/catalog.js';

const PRODUCTS = [
  { id_producto: 1, nombre: 'Chip 4D63', descripcion: 'Para llave automotriz', categoria: 'Chips' },
  { id_producto: 2, nombre: 'Llave ALBA', descripcion: 'Forja de alta seguridad', categoria: 'ALBA' },
  { id_producto: 3, nombre: 'Carcasa de Spark', descripcion: 'Carcasa Chevrolet', categoria: 'Carcasas' },
];

describe('catalog helpers', () => {
  it('filters products by category ignoring case and surrounding spaces', () => {
    expect(filterProductsByCategory(PRODUCTS, ' alba ')).toEqual([PRODUCTS[1]]);
    expect(filterProductsByCategory(PRODUCTS, 'chips')).toEqual([PRODUCTS[0]]);
    expect(filterProductsByCategory(PRODUCTS, 'inexistente')).toEqual([]);
    expect(filterProductsByCategory(null, 'alba')).toEqual([]);
  });

  it('searches products by name or description', () => {
    expect(searchProducts(PRODUCTS, '4d63')).toEqual([PRODUCTS[0]]);
    expect(searchProducts(PRODUCTS, 'chevrolet')).toEqual([PRODUCTS[2]]);
    expect(searchProducts(PRODUCTS, '  ')).toEqual(PRODUCTS);
    expect(searchProducts(PRODUCTS, 'sin coincidencias')).toEqual([]);
  });
});
