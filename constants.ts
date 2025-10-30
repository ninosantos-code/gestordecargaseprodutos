
import { ShipmentSize } from './types';

export const SHIPMENT_COSTS: Record<ShipmentSize, number> = {
  [ShipmentSize.Pequeno]: 10,
  [ShipmentSize.Medio]: 25,
  [ShipmentSize.Grande]: 40,
  [ShipmentSize.Especial]: 60,
};
