import { inject, Injectable, signal } from '@angular/core';
import { BarcodeScannerService } from '../../services/barcode-scanner.service';
import { ScanFlowService } from '../../services/scan-flow.service';

@Injectable()
export class ScanViewModel {
  private readonly scanner = inject(BarcodeScannerService);
  private readonly flow = inject(ScanFlowService);
  private active = false;
  readonly error = signal('');

  async start(): Promise<void> {
    this.active = true;
    this.error.set('');
    try {
      await this.scanner.start(code => this.close(code));
      // El usuario pudo salir mientras la cámara abría.
      if (!this.active) await this.scanner.stop();
    } catch {
      this.error.set('No se pudo abrir la cámara. Regresa y escribe el código a mano.');
    }
  }

  async stop(): Promise<void> {
    this.active = false;
    this.flow.finish();
    await this.scanner.stop();
  }

  close(code?: string): void {
    if (!this.active) return;
    this.active = false;
    this.flow.close(code);
  }
}
