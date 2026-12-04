import { inject, Injectable, NgZone, signal } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { PermissionState } from '../models/permission.model';


@Injectable({ providedIn: 'root' })
export class CameraPermissionService {
  private readonly zone = inject(NgZone);
  readonly state = signal<PermissionState>('unknown');

  constructor() {
    // Al volver de los ajustes del teléfono el permiso pudo cambiar.
    void App.addListener('resume', () => this.zone.run(() => void this.refresh()));
  }

  async refresh(): Promise<PermissionState> {
    return this.update(async () => (await BarcodeScanner.checkPermissions()).camera);
  }

  async request(): Promise<PermissionState> {
    return this.update(async () => (await BarcodeScanner.requestPermissions()).camera);
  }

  async openSettings(): Promise<void> {
    await BarcodeScanner.openSettings();
  }

  private async update(read: () => Promise<string>): Promise<PermissionState> {
    let next: PermissionState = 'unavailable';
    if (Capacitor.isNativePlatform()) {
      try {
        if ((await BarcodeScanner.isSupported()).supported) {
          const value = await read();
          next = value === 'granted' || value === 'limited' ? 'granted' : value === 'denied' ? 'denied' : 'prompt';
        }
      } catch {
        next = 'unavailable';
      }
    }
    this.state.set(next);
    return next;
  }
}
