export interface PurchaseDetails { supplierName: string; note: string | null; }
export interface NewPurchaseItem { productId: string; quantity: number; unitCost: number; }
export interface NewPurchase extends PurchaseDetails { clientRequestId: string; items: NewPurchaseItem[]; }
export interface PurchaseItem extends NewPurchaseItem { productName: string; lineTotal: number; }
export interface Purchase extends PurchaseDetails {
  id: string; folio: string; status: 'Received' | 'Cancelled'; total: number; createdAt: string; items: PurchaseItem[];
}
