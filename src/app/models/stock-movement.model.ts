export type MovementType = 'Entry' | 'Exit';
export interface NewStockMovement { type: MovementType; quantity: number; note: string | null; clientRequestId: string; }
export interface StockMovement {
  id: string; type: 'Initial' | MovementType; quantity: number;
  stockBefore: number; stockAfter: number; note: string | null; createdAt: string;
}
