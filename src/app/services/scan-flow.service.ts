import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CameraPermissionService } from './camera-permission.service';
import { NavigationService } from './navigation.service';

export type ScanResult =
  | { status: 'read'; code: string }
  | { status: 'cancelled' | 'denied' | 'unavailable' };

/** Abre el escáner desde cualquier pantalla y le devuelve el código leído. */
@Injectable({ providedIn: 'root' })
export class ScanFlowService {
  private readonly camera = inject(CameraPermissionService);
  private readonly router = inject(Router);
  private readonly navigation = inject(NavigationService);
  private resolve?: (result: ScanResult) => void;

  /** Pide la cámara solo al escanear; `explain` muestra el motivo antes del aviso del sistema. */
  async read(explain: () => Promise<boolean>): Promise<ScanResult> {
    let state = await this.camera.refresh();
    if (state === 'prompt') {
      if (!await explain()) return { status: 'cancelled' };
      state = await this.camera.request();
    }
    // Tras la primera negativa Android informa `prompt`, no `denied`; para el usuario es lo mismo.
    if (state !== 'granted') return { status: state === 'unavailable' ? 'unavailable' : 'denied' };
    const result = new Promise<ScanResult>(resolve => { this.resolve = resolve; });
    await this.router.navigateByUrl('/scan');
    return result;
  }

  /** El usuario terminó de escanear o tocó Cancelar. */
  close(code?: string): void {
    this.finish(code);
    void this.navigation.back();
  }

  /** También se llama si se sale con el botón Atrás; después de terminar no tiene efecto. */
  finish(code?: string): void {
    this.resolve?.(code ? { status: 'read', code } : { status: 'cancelled' });
    this.resolve = undefined;
  }
}
