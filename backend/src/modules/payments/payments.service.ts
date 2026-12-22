import { NotFoundError } from '../../shared/errors/app-error.js';
import type { AuthenticatedUser } from '../../shared/types/auth.js';
import type { UserRole } from '../../shared/types/roles.js';
import type { CreatePaymentInput, Payment, PaymentsRepository } from './payments.types.js';

const STAFF_ROLES: UserRole[] = ['Administrador', 'Empleado', 'Ventas'];

export class PaymentsService {
  constructor(private readonly repository: PaymentsRepository) {}

  async createPayment(user: AuthenticatedUser, input: CreatePaymentInput): Promise<Payment> {
    const order = await this.repository.findOrderById(input.id_pedido);
    if (!order) throw new NotFoundError('Pedido no encontrado');

    const canPay = order.id_usuario === user.id_usuario || STAFF_ROLES.includes(user.tipo_usuario);
    if (!canPay) {
      throw new NotFoundError('Pedido no encontrado');
    }

    const referencia = input.referencia?.trim() ? input.referencia.trim() : null;
    return this.repository.createPayment({
      idPedido: order.id_pedido,
      idUsuario: user.id_usuario,
      metodoPago: input.metodo_pago,
      referencia,
      monto: order.total,
    });
  }
}
