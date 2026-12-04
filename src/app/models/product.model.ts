export interface Product {
  id: string; name: string; brand: string; sku: string; barcode: string | null;
  categoryName: string; price: number; stock: number; minimumStock: number; trackStock: boolean; isActive: boolean;
}
