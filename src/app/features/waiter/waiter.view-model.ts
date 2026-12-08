import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, Observable } from 'rxjs';
import { describeError, errorStatus } from '../../core/api-error';
import { RequestKey } from '../../core/request-key';
import { WaiterRepository } from '../../data/waiter.repository';
import { Comanda, COMANDA_STATUS_LABELS, groupClabe, MenuItem, OPEN_STATUSES, TABLES } from '../../models/restaurant.model';
import { SessionService } from '../../services/session.service';

/** Comanda que el mesero está armando o editando. */
interface Draft { order: Comanda | null; table: string; note: string; cart: Map<string, number>; }
/** Cobro que el mesero está capturando en la mesa. */
interface Charge { orderId: string; method: 'cash' | 'transfer'; received: string; reference: string; }

/** Pantalla del mesero: sus mesas abiertas y la comanda con el menú en tarjetas. */
@Injectable()
export class WaiterViewModel {
  private readonly api = inject(WaiterRepository);
  private readonly sessionService = inject(SessionService);
  private readonly key = new RequestKey();

  readonly tables = TABLES;
  readonly statusLabels = COMANDA_STATUS_LABELS;
  readonly session = this.sessionService.waiter;
  readonly menu = signal<MenuItem[]>([]);
  readonly orders = signal<Comanda[]>([]);
  readonly draft = signal<Draft | null>(null);
  readonly charge = signal<Charge | null>(null);
  readonly busy = signal('');
  readonly error = signal('');
  readonly notice = signal('');
  readonly loadError = signal('');
  readonly confirmCancel = signal('');
  readonly query = signal('');

  readonly open = computed(() => this.orders().filter(order => OPEN_STATUSES.includes(order.status)));
  readonly served = computed(() => this.orders().filter(order => order.status === 'delivered'));
  readonly closed = computed(() => this.orders().filter(order => order.status === 'completed' || order.status === 'cancelled'));
  readonly busyTables = computed(() => new Set(this.open().map(order => order.tableName)));
  /** Lo que cobró en sus mesas: el efectivo lo entrega en caja. */
  readonly collected = computed(() => {
    let cash = 0, transfer = 0;
    for (const order of this.orders()) for (const payment of order.payments) {
      if (!payment.byWaiter) continue;
      if (payment.method === 'cash') cash += payment.amount; else transfer += payment.amount;
    }
    return { cash, transfer, total: cash + transfer };
  });
  readonly visible = computed(() => {
    const draft = this.draft();
    const text = this.query().trim().toLocaleLowerCase();
    return this.menu().filter(item => {
      const inCart = (draft?.cart.get(item.id) ?? 0) > 0;
      if (!inCart && (!item.available || this.max(item) <= 0)) return false;
      return !text || `${item.name} ${item.category}`.toLocaleLowerCase().includes(text);
    });
  });
  readonly lines = computed(() => {
    const draft = this.draft();
    if (!draft) return [];
    const byId = new Map(this.menu().map(item => [item.id, item]));
    return [...draft.cart].filter(([, quantity]) => quantity > 0).map(([id, quantity]) => {
      const item = byId.get(id);
      const saved = draft.order?.items.find(line => line.productId === id);
      return { id, quantity, name: item?.name ?? saved?.productName ?? 'Producto', price: saved?.unitPrice ?? item?.price ?? 0 };
    });
  });
  readonly pieces = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly total = computed(() => this.lines().reduce((sum, line) => sum + line.quantity * line.price, 0));
  readonly changed = computed(() => {
    const draft = this.draft();
    if (!draft?.order) return true;
    const before = draft.order.items.map(item => `${item.productId}:${item.quantity}`).sort().join();
    const after = this.lines().map(line => `${line.id}:${line.quantity}`).sort().join();
    return before !== after || draft.table !== draft.order.tableName || draft.note.trim() !== (draft.order.kitchenNote ?? '');
  });

  constructor() {
    // La cocina va cambiando el estado: se refresca solo mientras ve sus mesas.
    interval(20_000).pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe(() => { if (!this.draft() && !this.busy() && !this.charge()) this.loadOrders(); });
  }

  load(): void {
    this.loadError.set('');
    this.api.me().subscribe({ next: session => this.sessionService.waiter.set(session), error: error => this.handle(error, '', true) });
    this.api.menu().subscribe({ next: menu => this.menu.set(menu), error: error => this.handle(error, 'No se pudo cargar el menú.', true) });
    this.loadOrders();
  }

  private loadOrders(): void {
    this.api.orders().subscribe({ next: orders => this.orders.set(orders), error: error => this.handle(error, 'No se pudieron cargar tus comandas.', true) });
  }

  short(order: Comanda): string { return order.folio.slice(-4).toUpperCase(); }
  pieceCount(order: Comanda): number { return order.items.reduce((sum, item) => sum + item.quantity, 0); }
  groupClabe(clabe: string): string { return groupClabe(clabe); }

  newComanda(table = ''): void { this.reset(); this.draft.set({ order: null, table, note: '', cart: new Map() }); }
  editComanda(order: Comanda): void {
    this.reset();
    this.draft.set({ order, table: order.tableName, note: order.kitchenNote ?? '', cart: new Map(order.items.map(item => [item.productId, item.quantity])) });
  }
  closeDraft(): void { this.draft.set(null); this.error.set(''); this.query.set(''); }
  setTable(table: string): void { this.draft.update(draft => draft && { ...draft, table }); }
  setNote(note: string): void { this.draft.update(draft => draft && { ...draft, note }); }

  quantity(item: MenuItem): number { return this.draft()?.cart.get(item.id) ?? 0; }
  /** Lo que ya está en la comanda guardada ya salió del inventario, así que también cuenta como disponible. */
  max(item: MenuItem): number {
    const saved = this.draft()?.order?.items.find(line => line.productId === item.id)?.quantity ?? 0;
    return Math.min(99, item.trackStock ? item.stock + saved : 99);
  }
  /** Lo que ya se está cocinando no se quita desde aquí. */
  min(item: MenuItem): number {
    const order = this.draft()?.order;
    if (!order || order.status === 'pending') return 0;
    return order.items.find(line => line.productId === item.id)?.quantity ?? 0;
  }
  change(item: MenuItem, amount: number): void {
    this.draft.update(draft => {
      if (!draft) return draft;
      const next = Math.max(this.min(item), Math.min(this.max(item), (draft.cart.get(item.id) ?? 0) + amount));
      const cart = new Map(draft.cart);
      if (next > 0) cart.set(item.id, next); else cart.delete(item.id);
      return { ...draft, cart };
    });
  }

  send(): void {
    const draft = this.draft();
    if (!draft || this.busy()) return;
    const table = draft.table.trim();
    if (!table) { this.error.set('Elige la mesa.'); return; }
    if (!this.lines().length) { this.error.set('Agrega al menos un platillo.'); return; }
    const body = { tableName: table, kitchenNote: draft.note.trim() || null, items: this.lines().map(line => ({ productId: line.id, quantity: line.quantity })) };
    this.busy.set('send');
    this.error.set('');
    const request = draft.order ? this.api.update(draft.order.id, body) : this.api.create({ clientRequestId: this.key.for(body), ...body });
    request.subscribe({
      next: saved => {
        this.key.reset();
        this.busy.set('');
        this.put(saved);
        this.notice.set(draft.order ? `Comanda de ${saved.tableName} actualizada.` : `Comanda de ${saved.tableName} enviada a cocina.`);
        this.closeDraft();
        this.load();
      },
      error: error => { this.busy.set(''); this.handle(error, 'No se pudo guardar la comanda.'); this.loadOrders(); }
    });
  }

  markServed(order: Comanda): void { this.act(order, this.api.served(order.id), `${order.tableName}: comanda servida.`); }
  cancel(order: Comanda): void {
    if (this.confirmCancel() !== order.id) { this.confirmCancel.set(order.id); return; }
    this.act(order, this.api.cancel(order.id), `${order.tableName}: comanda cancelada.`);
  }

  startCharge(order: Comanda): void { this.reset(); this.charge.set({ orderId: order.id, method: 'cash', received: '', reference: '' }); }
  setCharge(patch: Partial<Charge>): void { this.charge.update(charge => charge && { ...charge, ...patch }); }
  changeDue(order: Comanda): number | null {
    const charge = this.charge();
    const received = Number(charge?.received);
    return charge?.received && Number.isFinite(received) ? Math.round((received - order.total) * 100) / 100 : null;
  }
  collect(order: Comanda): void {
    const charge = this.charge();
    if (!charge || charge.orderId !== order.id) return;
    const change = this.changeDue(order);
    if (charge.method === 'cash' && change !== null && change < 0) { this.error.set(`Faltan ${money(-change)} para completar el pago.`); return; }
    const label = charge.method === 'cash' ? 'en efectivo' : 'por transferencia';
    const extra = charge.method === 'cash' && change ? ` Entrega ${money(change)} de cambio.` : '';
    this.act(order, this.api.checkout(order.id, charge.method, charge.reference.trim() || null),
      `${order.tableName}: cobrada ${label} (${money(order.total)}).${extra}`, () => this.charge.set(null));
  }

  logout(): void { this.sessionService.close(); }

  private act(order: Comanda, request: Observable<Comanda>, message: string, done?: () => void): void {
    if (this.busy()) return;
    this.busy.set(order.id);
    this.notice.set('');
    this.error.set('');
    request.subscribe({
      next: saved => { this.busy.set(''); this.confirmCancel.set(''); this.put(saved); this.notice.set(message); done?.(); },
      error: error => { this.busy.set(''); this.confirmCancel.set(''); this.handle(error, 'No se pudo cambiar la comanda.'); this.loadOrders(); }
    });
  }

  private put(order: Comanda): void { this.orders.update(orders => [order, ...orders.filter(item => item.id !== order.id)]); }
  private reset(): void { this.notice.set(''); this.error.set(''); this.confirmCancel.set(''); this.charge.set(null); }

  private handle(error: unknown, fallback: string, loading = false): void {
    // Lo dieron de baja o lo pusieron fuera de turno.
    if (errorStatus(error) === 403) { this.sessionService.close(); return; }
    if (!fallback) return;
    (loading ? this.loadError : this.error).set(describeError(error, fallback));
  }
}

function money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value); }
