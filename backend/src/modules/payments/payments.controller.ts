import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../shared/errors/app-error.js';
import type { CreatePaymentInput } from './payments.types.js';
import type { PaymentsService } from './payments.service.js';

export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    if (!req.auth) throw new UnauthorizedError('Debes iniciar sesión');
    const input = req.validated?.body as CreatePaymentInput;
    const payment = await this.service.createPayment(req.auth, input);
    res.status(201).json({
      exito: true,
      mensaje: 'Pago simulado registrado correctamente',
      ...payment,
    });
  };
}
