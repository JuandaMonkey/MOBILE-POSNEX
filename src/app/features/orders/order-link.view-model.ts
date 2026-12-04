import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { describeError } from '../../core/api-error';
import { qrImage } from '../../core/qr';
import { CustomerOrderRepository } from '../../data/customer-order.repository';
import { OrderLink } from '../../models/customer-order.model';
import { SessionService } from '../../services/session.service';
import { ShareService } from '../../services/share.service';

@Injectable()
export class OrderLinkViewModel {
  private readonly repository = inject(CustomerOrderRepository);
  private readonly session = inject(SessionService);
  private readonly sharing = inject(ShareService);

  readonly link = signal<OrderLink | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly exists = computed(() => !!this.link()?.code);
  readonly qr = computed(() => { const url = this.link()?.url; return url ? qrImage(url) : null; });

  load(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.repository.getLink(this.session.businessId()).subscribe({
      next: link => { this.link.set(link); this.loading.set(false); },
      error: error => { this.loadError.set(describeError(error, 'No pudimos consultar tu link.')); this.loading.set(false); }
    });
  }

  create(): void {
    this.run(this.repository.createLink(this.session.businessId()), link => this.link.set(link), 'Link listo para compartir.', 'No se pudo generar el link.');
  }

  remove(): void {
    this.run(this.repository.deleteLink(this.session.businessId()), () => this.link.set({ code: null, url: null }), 'Link desactivado.', 'No se pudo desactivar el link.');
  }

  share(): void {
    const url = this.link()?.url;
    if (url) void this.sharing.link(`Haz tu pedido en ${this.session.business()?.name}:`, url);
  }

  private run<T>(request: Observable<T>, apply: (value: T) => void, message: string, fallback: string): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.message.set('');
    request.subscribe({
      next: value => { this.busy.set(false); apply(value); this.message.set(message); },
      error: error => { this.busy.set(false); this.error.set(describeError(error, fallback)); }
    });
  }
}
