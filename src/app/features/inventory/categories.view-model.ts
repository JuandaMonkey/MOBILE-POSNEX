import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { describeError } from '../../core/api-error';
import { CategoryRepository } from '../../data/category.repository';
import { Category } from '../../models/category.model';
import { SessionService } from '../../services/session.service';

@Injectable()
export class CategoriesViewModel {
  private readonly repository = inject(CategoryRepository);
  private readonly session = inject(SessionService);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');

  load(): void {
    this.loadError.set('');
    this.repository.list(this.session.businessId()).subscribe({
      next: items => { this.categories.set(items); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No pudimos cargar las categorías.')); this.loading.set(false); }
    });
  }

  save(name: string, category?: Category): void {
    const clean = name.trim();
    if (!clean || clean.length > 80) { this.error.set('El nombre debe tener entre 1 y 80 caracteres.'); return; }
    const input = { name: clean, description: category?.description ?? null };
    const businessId = this.session.businessId();
    this.run(category ? this.repository.update(businessId, category.id, input) : this.repository.create(businessId, input), 'No se pudo guardar la categoría.');
  }

  remove(category: Category): void {
    this.run(this.repository.delete(this.session.businessId(), category.id), 'No se pudo eliminar la categoría.');
  }

  private run(request: Observable<unknown>, fallback: string): void {
    if (this.busy()) return;
    this.error.set('');
    this.busy.set(true);
    request.subscribe({
      next: () => { this.busy.set(false); this.load(); },
      error: error => { this.busy.set(false); this.error.set(describeError(error, fallback)); this.load(); }
    });
  }
}
