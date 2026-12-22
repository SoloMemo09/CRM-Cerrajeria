import type { AuthenticatedUser } from '../../shared/types/auth.js';

export interface SaleCartItem {
  id_producto: number;
  cantidad: number;
}

export interface CreateSaleInput {
  direccion_envio: string;
  carrito: SaleCartItem[];
}

export interface SaleProduct {
  id_producto: number;
  nombre: string;
  precio: number;
  cantidad_stock: number;
}

export interface CreateOrderDetailRecord {
  idProducto: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface SaleTransaction {
  findProductsByIds(ids: number[]): Promise<SaleProduct[]>;
  decrementStock(idProducto: number, cantidad: number, stockEsperado: number): Promise<boolean>;
  createOrder(idUsuario: number, total: number): Promise<number>;
  createOrderDetail(idPedido: number, detail: CreateOrderDetailRecord): Promise<void>;
  createShipment(idPedido: number, direccionEnvio: string): Promise<void>;
}

export interface OrderHistoryItem {
  id_pedido: number;
  fecha_pedido: Date | string;
  estado_pedido: string;
  total: number;
  nombre_usuario?: string;
  id_envio: number | null;
  direccion_envio: string | null;
  estado_envio: string | null;
}

export interface LastOrder {
  id_pedido: number;
}

export interface OrdersRepository {
  transaction<T>(callback: (tx: SaleTransaction) => Promise<T>): Promise<T>;
  findHistory(idUsuario?: number): Promise<OrderHistoryItem[]>;
  findLastOrderByUser(idUsuario: number): Promise<LastOrder | null>;
}

export type SaleActor = AuthenticatedUser;
