import { inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { describeError, describeRetryableError, errorStatus } from '../../core/api-error';
import { parseMoney, parseQuantity } from '../../core/numbers';
import { RequestKey } from '../../core/request-key';
import { CategoryRepository } from '../../data/category.repository';
import { ProductRepository } from '../../data/product.repository';
import { Category } from '../../models/category.model';
import { Product, ProductInput } from '../../models/product.model';
import { NavigationService } from '../../services/navigation.service';
import { SessionService } from '../../services/session.service';

@Injectable()
export class ProductFormViewModel {
  private readonly products = inject(ProductRepository);
  private readonly categoryRepository = inject(CategoryRepository);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly navigation = inject(NavigationService);
  private readonly requestKey = new RequestKey();

  /** `null` al crear un producto. */
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  readonly product = signal<Product | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');

  readonly name = signal('');
  readonly brand = signal('');
  readonly categoryId = signal('');
  readonly sku = signal('');
  readonly barcode = signal('');
  readonly cost = signal('');
  readonly price = signal('');
  readonly initialStock = signal('');
  readonly minimumStock = signal('');
  readonly trackStock = signal(true);
  readonly isActive = signal(true);

  /** Se repite al volver de Categorías o Existencias sin perder lo que el usuario ya escribió. */
  load(): void {
    const businessId = this.session.businessId();
    const firstLoad = !this.categories().length && !this.product();
    this.loading.set(firstLoad);
    this.loadError.set('');
    forkJoin({
      categories: this.categoryRepository.list(businessId),
      product: this.id ? this.products.get(businessId, this.id) : of(null)
    }).subscribe({
      next: ({ categories, product }) => {
        this.categories.set(categories);
        if (!categories.some(category => category.id === this.categoryId())) this.categoryId.set('');
        if (product && !this.product()) this.fill(product);
        this.product.set(product);
        this.loading.set(false);
      },
      error: error => { this.loadError.set(describeError(error, 'No pudimos cargar el producto.')); this.loading.set(false); }
    });
  }

  save(): void {
    if (this.busy()) return;
    const input = this.read();
    if (typeof input === 'string') { this.error.set(input); return; }
    const businessId = this.session.businessId();
    const payload = { ...input.product, initialStock: input.initialStock };
    const request = this.id
      ? this.products.update(businessId, this.id, input.product)
      : this.products.create(businessId, { ...payload, clientRequestId: this.requestKey.for(payload) });
    this.error.set('');
    this.busy.set(true);
    request.subscribe({
      next: () => { this.busy.set(false); void this.navigation.back(); },
      error: error => { this.busy.set(false); this.error.set(describeRetryableError(error, 'No se pudo guardar el producto. Revisa los datos.')); }
    });
  }

  remove(): void {
    if (this.busy() || !this.id) return;
    this.error.set('');
    this.busy.set(true);
    this.products.delete(this.session.businessId(), this.id).subscribe({
      next: () => { this.busy.set(false); void this.navigation.back(); },
      error: error => {
        this.busy.set(false);
        // Ya no existe: un intento anterior sí se completó.
        if (errorStatus(error) === 404) void this.navigation.back();
        else this.error.set(describeError(error, 'No se pudo eliminar el producto.'));
      }
    });
  }

  showCategories(): void { this.router.navigateByUrl('/categories'); }
  showStock(): void { if (this.id) this.router.navigate(['/products', this.id, 'stock']); }

  private fill(product: Product): void {
    this.name.set(product.name);
    this.brand.set(product.brand);
    this.categoryId.set(product.categoryId);
    this.sku.set(product.sku);
    this.barcode.set(product.barcode ?? '');
    this.cost.set(String(product.cost));
    this.price.set(String(product.price));
    this.minimumStock.set(String(product.minimumStock));
    this.trackStock.set(product.trackStock);
    this.isActive.set(product.isActive);
  }

  /** Devuelve los datos validados o el mensaje del primer problema. */
  private read(): { product: ProductInput; initialStock: number } | string {
    const name = this.name().trim(), brand = this.brand().trim(), sku = this.sku().trim(), barcode = this.barcode().trim();
    const cost = parseMoney(this.cost()), price = parseMoney(this.price());
    const minimumStock = parseQuantity(this.minimumStock() || '0'), initialStock = parseQuantity(this.initialStock() || '0');
    if (!name || name.length > 160) return 'Escribe el nombre del producto (máximo 160 caracteres).';
    if (!brand || brand.length > 120) return 'Escribe la marca (máximo 120 caracteres).';
    if (!this.categoryId()) return 'Elige una categoría.';
    if (!sku || sku.length > 64) return 'Escribe el SKU (máximo 64 caracteres).';
    if (barcode.length > 64) return 'El código de barras admite hasta 64 caracteres.';
    if (cost === null) return 'El costo debe ser un número con hasta dos decimales, sin comas de miles.';
    if (!price) return 'El precio debe ser mayor que cero, con hasta dos decimales y sin comas de miles.';
    if (minimumStock === null) return 'El mínimo debe ser un número entero de 0 a 1,000,000.';
    if (initialStock === null) return 'La existencia inicial debe ser un número entero de 0 a 1,000,000.';
    return {
      product: {
        categoryId: this.categoryId(), name, brand, sku, barcode: barcode || null, cost, price, minimumStock,
        trackStock: this.trackStock(), isActive: this.isActive(), imageUrl: this.product()?.imageUrl ?? null
      },
      initialStock: this.trackStock() ? initialStock : 0
    };
  }
}
