/** Platillo del menú del restaurante (un producto del catálogo). */
export interface MenuItem {
  id: string; categoryId: string; category: string; name: string; price: number;
  stock: number; trackStock: boolean; available: boolean; imageUrl: string | null;
}

export interface Waiter {
  id: string; name: string; phone: string | null; isActive: boolean;
  /** Con usuario el mesero entra a tomar comandas desde su teléfono. */
  username?: string | null;
}

export interface SaveWaiter {
  name: string; phone: string | null; isActive?: boolean; username: string | null;
  /** Vacía al editar conserva la contraseña actual. */
  password: string | null;
}

export type ComandaStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'completed' | 'cancelled';
export type PayMethod = 'cash' | 'card' | 'transfer';

export interface ComandaItem { productId: string; productName: string; quantity: number; unitPrice: number; lineTotal: number; }
export interface ComandaPayment { method: PayMethod; amount: number; reference: string | null; byWaiter?: boolean; }

/** Comanda de una mesa. */
export interface Comanda {
  id: string; folio: string; tableName: string; waiterId: string | null; waiterName: string | null;
  kitchenNote: string | null; status: ComandaStatus; subtotal: number; discount: number; total: number;
  createdAt: string; items: ComandaItem[]; payments: ComandaPayment[];
}

export interface ComandaLine { productId: string; quantity: number; }
export interface SaveComanda { clientRequestId?: string; tableName: string; kitchenNote: string | null; items: ComandaLine[]; }
export interface NewComanda extends SaveComanda { clientRequestId: string; waiterId: string; discount: number; }

/** Quién cobra: el mesero en la mesa o solo en caja. */
export interface RestaurantSettings { waitersCanCharge: boolean; }

export interface TransferAccount { clabe: string; bank: string; holder: string; }

/** Mesero que entró con su cuenta. */
export interface WaiterSession {
  waiterId: string; businessId: string; waiterName: string; businessName: string; username: string | null;
  canCharge: boolean; transferTo: TransferAccount | null;
}

export const TABLES: readonly string[] = [...Array.from({ length: 12 }, (_, i) => `Mesa ${i + 1}`), 'Barra', 'Para llevar'];

export const COMANDA_STATUS_LABELS: Record<ComandaStatus, string> = {
  pending: 'Nueva', preparing: 'En cocina', ready: 'Lista', delivered: 'Servida', completed: 'Cobrada', cancelled: 'Cancelada'
};

export const PAY_LABELS: Record<PayMethod, string> = { cash: 'Efectivo', card: 'Tarjeta', transfer: 'Transferencia' };

/** Estados a los que el dueño puede pasar una comanda desde el que tiene. */
export const NEXT_STATUS: Partial<Record<ComandaStatus, ComandaStatus[]>> = {
  pending: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'], ready: ['delivered', 'cancelled']
};

export const OPEN_STATUSES: readonly ComandaStatus[] = ['pending', 'preparing', 'ready'];

/** "Efectivo · cobró Luis" o "Tarjeta · en caja". */
export function paidWith(order: Comanda): string {
  if (!order.payments.length) return '';
  const methods = [...new Set(order.payments.map(payment => PAY_LABELS[payment.method] ?? payment.method))].join(' + ');
  return order.payments.some(payment => payment.byWaiter) ? `${methods} · cobró ${order.waiterName ?? 'el mesero'}` : `${methods} · en caja`;
}

/** Usuario del mesero: 3 a 30 letras, números, punto, guion o guion bajo. */
export const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;

export function groupClabe(clabe: string): string { return clabe.replace(/(\d{3})(\d{3})(\d{11})(\d)/, '$1 $2 $3 $4'); }
