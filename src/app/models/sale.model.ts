export type PaymentMethod = 'cash' | 'card' | 'transfer';
export interface NewSale {
  clientRequestId: string; discount: number; customerName: string | null; customerPhone: string | null;
  items: { productId: string; quantity: number }[];
  payments: { method: PaymentMethod; amount: number; reference: string | null }[];
}
export interface Sale {
  id: string; folio: string; status: string; total: number; createdAt: string;
  items: { productId: string; productName: string; quantity: number; unitPrice: number; lineTotal: number }[];
  payments: { method: string; amount: number }[];
}
