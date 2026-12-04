import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BarcodeScannerService } from '../../services/barcode-scanner.service';

@Injectable()
export class ScanViewModel {
  private readonly scanner = inject(BarcodeScannerService);
  private readonly router = inject(Router);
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
    await this.scanner.stop();
  }

  close(code?: string): void {
    if (!this.active) return;
    this.active = false;
    this.router.navigate(['/products'], { queryParams: code ? { code } : {}, replaceUrl: true });
  }
}
