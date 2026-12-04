import { inject, Injectable, NgZone, signal } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Subject } from 'rxjs';
import { OrderReference } from '../models/customer-order.model';
import { PermissionState } from '../models/permission.model';

/** Plugin propio (`FirebaseStatusPlugin.java`): sin `google-services.json`, pedir el token cierra la app. */
const FirebaseStatus = registerPlugin<{ get(): Promise<{ configured: boolean }> }>('FirebaseStatus');
/** La API envía los avisos a este canal; si cambia aquí, también cambia en la API. */
const CHANNEL_ID = 'pedidos';

/** Permiso, canal y avisos de Android. No sabe de sesiones ni de pedidos. */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly zone = inject(NgZone);
  /** Parte de la hora para no reemplazar avisos que quedaron de la vez anterior. */
  private nextId = Date.now() % 1_000_000_000;

  readonly state = signal<PermissionState>('unknown');
  /** Identificador de este teléfono en Firebase. Es nulo si Firebase no está configurado. */
  readonly deviceToken = signal<string | null>(null);
  readonly tapped = signal<OrderReference | null>(null);
  readonly received = new Subject<void>();

  constructor() {
    if (!Capacitor.isNativePlatform()) { this.state.set('unavailable'); return; }
    void App.addListener('resume', () => this.zone.run(() => void this.refresh()));
    void PushNotifications.addListener('registration', token => this.zone.run(() => this.deviceToken.set(token.value)));
    void PushNotifications.addListener('registrationError', () => this.zone.run(() => this.deviceToken.set(null)));
    void PushNotifications.addListener('pushNotificationReceived', () => this.zone.run(() => this.received.next()));
    void PushNotifications.addListener('pushNotificationActionPerformed', event => this.tap(event.notification.data));
    void LocalNotifications.addListener('localNotificationActionPerformed', event => this.tap(event.notification.extra));
    void PushNotifications.createChannel({
      id: CHANNEL_ID, name: 'Pedidos de clientes', description: 'Avisa cuando un cliente hace un pedido.', importance: 5, visibility: 1
    });
    void this.refresh();
  }

  async refresh(): Promise<PermissionState> {
    return this.update(async () => (await PushNotifications.checkPermissions()).receive);
  }

  async request(): Promise<PermissionState> {
    return this.update(async () => (await PushNotifications.requestPermissions()).receive);
  }

  /** Abre la ficha de POSNEX en los ajustes del teléfono, donde están todos sus permisos. */
  async openSettings(): Promise<void> { await BarcodeScanner.openSettings(); }

  /** Pide a Firebase el identificador del teléfono; llega en `deviceToken`. */
  async register(): Promise<void> {
    if ((await FirebaseStatus.get()).configured) await PushNotifications.register();
  }

  async show(title: string, body: string, order: OrderReference): Promise<void> {
    if (this.state() !== 'granted') return;
    // Se muestra al momento; sin `isExactNotification: false` el plugin abriría los ajustes de alarmas.
    await LocalNotifications.schedule({
      notifications: [{ id: this.nextId++, title, body, channelId: CHANNEL_ID, extra: order, isExactNotification: false }]
    });
  }

  private tap(data: unknown): void {
    const { businessId, orderId } = (data ?? {}) as Partial<OrderReference>;
    if (typeof businessId === 'string' && typeof orderId === 'string') this.zone.run(() => this.tapped.set({ businessId, orderId }));
  }

  private async update(read: () => Promise<string>): Promise<PermissionState> {
    if (!Capacitor.isNativePlatform()) return this.state();
    const value = await read();
    this.state.set(value === 'granted' ? 'granted' : value === 'denied' ? 'denied' : 'prompt');
    return this.state();
  }
}
