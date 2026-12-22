import type { Request, Response } from 'express';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { ShipmentStatus } from './shipments.types.js';
import type { ShipmentsService } from './shipments.service.js';

export class ShipmentsController {
  constructor(private readonly service: ShipmentsService) {}

  update = async (req: Request, res: Response): Promise<void> => {
    const idEnvio = parseIdParam(req.params.id_envio, 'id de envío');
    const { estado_envio } = req.validated?.body as { estado_envio: ShipmentStatus };
    const shipment = await this.service.updateStatus(idEnvio, estado_envio);
    res.json({
      exito: true,
      mensaje: 'Estado actualizado correctamente en envío y pedido',
      ...shipment,
    });
  };
}
