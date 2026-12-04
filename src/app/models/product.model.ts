/** Datos que el usuario puede editar. Las existencias cambian solo con movimientos, compras y ventas. */
export interface ProductInput {
  categoryId: string; name: string; brand: string; sku: string; barcode: string | null;
  cost: number; price: number; minimumStock: number; trackStock: boolean; isActive: boolean; imageUrl: string | null;
}
export interface NewProduct extends ProductInput { initialStock: number; clientRequestId: string; }
export interface Product extends ProductInput { id: string; categoryName: string; stock: number; }

export function isLowStock(product: Product): boolean {
  return product.trackStock && product.stock <= product.minimumStock;
}

export function matchesProduct(product: Product, text: string): boolean {
  const term = text.trim().toLowerCase();
  return !term || [product.name, product.brand, product.sku, product.barcode].some(value => value?.toLowerCase().includes(term));
}
