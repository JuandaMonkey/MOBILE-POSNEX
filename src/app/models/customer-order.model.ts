export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type OrderAction = 'accept' | 'cancel' | 'complete';
export type DeliveryStage = 'searching' | 'assigned' | 'on_the_way' | 'arriving' | 'delivered';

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
