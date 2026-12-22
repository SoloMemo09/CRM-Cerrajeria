import { NotFoundError } from '../../shared/errors/app-error.js';
import type {
  ShipmentStatus,
  ShipmentsRepository,
  UpdateShipmentResult,
} from './shipments.types.js';

export class ShipmentsService {
  constructor(private readonly repository: ShipmentsRepository) {}

  async updateStatus(idEnvio: number, estadoEnvio: ShipmentStatus): Promise<UpdateShipmentResult> {
    const updated = await this.repository.updateStatus(idEnvio, estadoEnvio);
    if (!updated) throw new NotFoundError('Envío no encontrado');
    return updated;
  }
}
