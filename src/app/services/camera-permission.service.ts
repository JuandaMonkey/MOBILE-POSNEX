import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';

/** `unavailable`: no es la app instalada (navegador) o el dispositivo no tiene cámara compatible. */
export type CameraState = 'unknown' | 'prompt' | 'granted' | 'denied' | 'unavailable';

@Injectable({ providedIn: 'root' })
export class CameraPermissionService {
  readonly state = signal<CameraState>('unknown');

  async refresh(): Promise<CameraState> {
    return this.update(async () => (await BarcodeScanner.checkPermissions()).camera);
  }

  async request(): Promise<CameraState> {
    return this.update(async () => (await BarcodeScanner.requestPermissions()).camera);
  }

  async openSettings(): Promise<void> {
    await BarcodeScanner.openSettings();
  }

  private async update(read: () => Promise<string>): Promise<CameraState> {
    let next: CameraState = 'unavailable';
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
