export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type OrderAction = 'accept' | 'cancel' | 'complete';
export type DeliveryStage = 'searching' | 'assigned' | 'on_the_way' | 'arriving' | 'delivered';

export type PaymentMethod = 'cash' | 'transfer';
/** delivery: se lo llevan al cliente. pickup: el cliente pasa a recogerlo al negocio. */
export type Fulfillment = 'delivery' | 'pickup';
/** on_delivery: efectivo al recibir. Las demás son de transferencia. */
export type PaymentStatus = 'on_delivery' | 'awaiting_proof' | 'in_review' | 'confirmed' | 'rejected';
export interface TransferAccount { clabe: string; bank: string; holder: string; }
export interface OrderPayment {
  method: PaymentMethod; status: PaymentStatus; reference: string; transferTo: TransferAccount | null;
  rejectionReason: string | null; reviewedAt: string | null;
}
/** Cómo cobra y entrega el negocio sus pedidos en línea. */
export interface PaymentSettings { acceptsTransfers: boolean; transferAccount: TransferAccount | null; acceptsPickup?: boolean; pickupAddress?: string | null; }
export interface UpdatePaymentSettings { acceptsTransfers: boolean; clabe: string; bank: string; holder: string; acceptsPickup: boolean; pickupAddress: string | null; }

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  on_delivery: 'Paga al recibir', awaiting_proof: 'Esperando comprobante', in_review: 'Revisa la transferencia',
  confirmed: 'Transferencia confirmada', rejected: 'Comprobante rechazado'
};

export interface OrderLink { code: string | null; url: string | null; }
export interface OrderReference { businessId: string; orderId: string; }

export interface DeliveryAddress {
  street: string; neighborhood: string | null; city: string; state: string; zipCode: string;
  latitude: number | null; longitude: number | null; references: string | null;
}

/** Pedido que hizo un cliente invitado con el link del negocio. */
export interface CustomerOrder {
  id: string; folio: string; status: OrderStatus; total: number; customerName: string; customerPhone: string;
  address: DeliveryAddress | null; note: string | null; createdAt: string; acceptedAt: string | null;
  /** Entrega de demostración calculada por la API. No existe en Uber Direct. */
  simulatedDelivery: { stage: DeliveryStage; progress: number } | null;
  items: { productId: string; productName: string; quantity: number; unitPrice: number; lineTotal: number }[];
  payment?: OrderPayment;
  fulfillment?: Fulfillment;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Por aceptar', confirmed: 'En proceso', completed: 'Entregado', cancelled: 'Cancelado'
};

export const DELIVERY_STAGE_LABELS: Record<DeliveryStage, string> = {
  searching: 'Buscando repartidor', assigned: 'El repartidor va por el pedido', on_the_way: 'El pedido va en camino',
  arriving: 'El repartidor está llegando', delivered: 'El repartidor llegó con el cliente'
};

export function isActiveOrder(order: CustomerOrder): boolean {
  return order.status === 'pending' || order.status === 'confirmed';
}

export function addressLine(address: DeliveryAddress): string {
  return [address.street, address.neighborhood, `${address.zipCode} ${address.city}`, address.state].filter(Boolean).join(', ');
}

/** Abre Google Maps en el punto marcado o, si el cliente no marcó ninguno, busca la dirección escrita. */
export function mapUrl(address: DeliveryAddress): string {
  const query = address.latitude != null && address.longitude != null ? `${address.latitude},${address.longitude}` : addressLine(address);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function isTransfer(order: CustomerOrder): boolean { return order.payment?.method === 'transfer'; }

/** CLABE: 18 dígitos y el último es de control. */
export function isValidClabe(clabe: string): boolean {
  if (!/^\d{18}$/.test(clabe)) return false;
  const weights = [3, 7, 1];
  const sum = [...clabe.slice(0, 17)].reduce((total, digit, index) => total + (Number(digit) * weights[index % 3]) % 10, 0);
  return (10 - (sum % 10)) % 10 === Number(clabe[17]);
}
