export const PAYMENT_METHODS = [
  'Tarjeta simulada',
  'Transferencia simulada',
  'Efectivo en tienda',
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface CreatePaymentInput {
  id_pedido: number;
  metodo_pago: PaymentMethod;
  referencia?: string;
}

export interface PaymentOrder {
  id_pedido: number;
  id_usuario: number;
  total: number;
}

export interface CreatePaymentRecord {
  idPedido: number;
  idUsuario: number;
  metodoPago: PaymentMethod;
  referencia: string | null;
  monto: number;
}

export interface Payment {
  id_pago: number;
  id_pedido: number;
  id_usuario: number;
  metodo_pago: PaymentMethod;
  referencia: string | null;
  monto: number;
}

export interface PaymentsRepository {
  findOrderById(idPedido: number): Promise<PaymentOrder | null>;
  createPayment(input: CreatePaymentRecord): Promise<Payment>;
}
