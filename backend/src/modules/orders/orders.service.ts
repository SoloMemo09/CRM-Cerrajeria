import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors/app-error.js';
import type { AuthenticatedUser } from '../../shared/types/auth.js';
import type { UserRole } from '../../shared/types/roles.js';
import type {
  CreateSaleInput,
  OrderHistoryItem,
  OrdersRepository,
  SaleTransaction,
} from './orders.types.js';

const STAFF_ROLES: UserRole[] = ['Administrador', 'Empleado', 'Ventas'];

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export class OrdersService {
  constructor(private readonly repository: OrdersRepository) {}

  async createSale(
    user: AuthenticatedUser,
    input: CreateSaleInput,
  ): Promise<{ id_pedido: number; total: number }> {
    return this.repository.transaction(async (tx) => {
      const productMap = await this.loadProducts(tx, input);
      const items = input.carrito.map((item) => {
        const product = productMap.get(item.id_producto);
        if (!product) throw new NotFoundError('Producto no encontrado');
        if (product.cantidad_stock < item.cantidad) {
          throw new ConflictError('Stock insuficiente para completar la compra');
        }
        const precioUnitario = roundMoney(product.precio);
        return {
          idProducto: product.id_producto,
          cantidad: item.cantidad,
          stockActual: product.cantidad_stock,
          precioUnitario,
          subtotal: roundMoney(precioUnitario * item.cantidad),
        };
      });
      const total = roundMoney(items.reduce((sum, item) => sum + item.subtotal, 0));

      for (const item of items) {
        const reserved = await tx.decrementStock(item.idProducto, item.cantidad, item.stockActual);
        if (!reserved) {
          throw new ConflictError('Stock insuficiente para completar la compra');
        }
      }

      const idPedido = await tx.createOrder(user.id_usuario, total);
      for (const item of items) {
        await tx.createOrderDetail(idPedido, item);
      }
      await tx.createShipment(idPedido, input.direccion_envio);

      return { id_pedido: idPedido, total };
    });
  }

  async history(user: AuthenticatedUser, targetUserId?: number): Promise<OrderHistoryItem[]> {
    if (targetUserId !== undefined) {
      this.assertCanAccessUser(user, targetUserId);
      return this.repository.findHistory(targetUserId);
    }
    if (this.isStaff(user)) return this.repository.findHistory();
    return this.repository.findHistory(user.id_usuario);
  }

  async lastOrder(user: AuthenticatedUser, targetUserId: number): Promise<{ id_pedido: number }> {
    this.assertCanAccessUser(user, targetUserId);
    const order = await this.repository.findLastOrderByUser(targetUserId);
    if (!order) throw new NotFoundError('No hay pedidos para este usuario');
    return order;
  }

  private async loadProducts(tx: SaleTransaction, input: CreateSaleInput) {
    const ids = input.carrito.map((item) => item.id_producto);
    const products = await tx.findProductsByIds(ids);
    const productMap = new Map(products.map((product) => [product.id_producto, product]));
    if (productMap.size !== ids.length) {
      throw new NotFoundError('Producto no encontrado');
    }
    return productMap;
  }

  private isStaff(user: AuthenticatedUser): boolean {
    return STAFF_ROLES.includes(user.tipo_usuario);
  }

  private assertCanAccessUser(user: AuthenticatedUser, targetUserId: number): void {
    if (user.id_usuario === targetUserId) return;
    if (!this.isStaff(user)) {
      throw new ForbiddenError('No puedes consultar pedidos de otro usuario');
    }
  }
}
