import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../shared/errors/app-error.js';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { CreateSaleInput } from './orders.types.js';
import type { OrdersService } from './orders.service.js';

export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  createSale = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError('Debes iniciar sesión');
    const input = req.validated?.body as CreateSaleInput;
    const sale = await this.service.createSale(req.auth, input);
    res.status(201).json({
      exito: true,
      mensaje: 'Venta registrada correctamente',
      ...sale,
    });
  };

  history = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError('Debes iniciar sesión');
    res.json(await this.service.history(req.auth));
  };

  userHistory = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError('Debes iniciar sesión');
    const idUsuario = parseIdParam(req.params.id_usuario, 'id de usuario');
    res.json(await this.service.history(req.auth, idUsuario));
  };

  lastOrder = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError('Debes iniciar sesión');
    const idUsuario = parseIdParam(req.params.id_usuario, 'id de usuario');
    res.json(await this.service.lastOrder(req.auth, idUsuario));
  };
}
