import { inject, Injectable, NgZone } from '@angular/core';
import { PluginListenerHandle } from '@capacitor/core';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';

/** Envuelve el lector de Google ML Kit, que procesa la imagen dentro del teléfono. */
@Injectable({ providedIn: 'root' })
export class BarcodeScannerService {
  private readonly zone = inject(NgZone);
  private listener?: PluginListenerHandle;

  async start(onCode: (code: string) => void): Promise<void> {
    this.listener = await BarcodeScanner.addListener('barcodesScanned', event => {
      const code = event.barcodes[0]?.rawValue;
      if (code) this.zone.run(() => onCode(code));
    });
    await BarcodeScanner.startScan();
  }

  async stop(): Promise<void> {
    await this.listener?.remove();
    this.listener = undefined;
    try { await BarcodeScanner.stopScan(); } catch { /* La cámara no llegó a abrirse. */ }
  }
}
