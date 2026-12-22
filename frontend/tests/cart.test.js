import { describe, expect, it } from 'vitest';
import {
  addItem,
  cartTotal,
  clearStoredCart,
  loadCart,
  normalizeCart,
  removeItem,
  saveCart,
} from '../js/lib/cart.js';

function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe('cart helpers', () => {
  it('normalizes stored cart data and drops invalid items', () => {
    const raw = [
      { id_producto: '1', nombre: 'Llave A', precio: '120', cantidad: '2' },
      { id_producto: 2, nombre: 'Llave B', precio: 50, cantidad: 0 },
      null,
      { id_producto: 3, nombre: 'Llave C' },
    ];

    expect(normalizeCart(raw)).toEqual([
      { id_producto: 1, nombre: 'Llave A', precio: 120, cantidad: 2 },
      { id_producto: 2, nombre: 'Llave B', precio: 50, cantidad: 1 },
    ]);
    expect(normalizeCart('not-json')).toEqual([]);
    expect(normalizeCart(null)).toEqual([]);
  });

  it('adds items without mutating the original cart', () => {
    const initial = [{ id_producto: 1, nombre: 'Llave A', precio: 10, cantidad: 1 }];
    const repeated = addItem(initial, { id_producto: 1, nombre: 'Llave A', precio: 10 });

    expect(repeated).toEqual([{ id_producto: 1, nombre: 'Llave A', precio: 10, cantidad: 2 }]);
    expect(initial[0].cantidad).toBe(1);

    const withNew = addItem(initial, { id_producto: 2, nombre: 'Llave B', precio: 25 });
    expect(withNew).toHaveLength(2);
    expect(withNew[1]).toEqual({ id_producto: 2, nombre: 'Llave B', precio: 25, cantidad: 1 });
  });

  it('removes items and calculates the total', () => {
    const cart = [
      { id_producto: 1, nombre: 'Llave A', precio: 120, cantidad: 2 },
      { id_producto: 2, nombre: 'Llave B', precio: 50, cantidad: 1 },
    ];

    expect(removeItem(cart, 1)).toEqual([cart[1]]);
    expect(cart).toHaveLength(2);
    expect(cartTotal(cart)).toBe(290);
    expect(cartTotal([])).toBe(0);
  });

  it('persists and clears the cart through storage', () => {
    const storage = createStorage();
    saveCart([{ id_producto: 1, nombre: 'Llave A', precio: 10, cantidad: 1 }], storage);

    expect(loadCart(storage)).toEqual([
      { id_producto: 1, nombre: 'Llave A', precio: 10, cantidad: 1 },
    ]);

    clearStoredCart(storage);
    expect(loadCart(storage)).toEqual([]);
  });
});
