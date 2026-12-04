import { computed, inject, Injectable } from '@angular/core';
import { CameraPermissionService, CameraState } from '../../services/camera-permission.service';

const LABELS: Record<CameraState, string> = {
  unknown: 'Revisando…', prompt: 'Sin solicitar', granted: 'Permitida', denied: 'Denegada', unavailable: 'No disponible'
};

@Injectable()
export class PermissionsViewModel {
  private readonly camera = inject(CameraPermissionService);

  readonly label = computed(() => LABELS[this.camera.state()]);
  readonly granted = computed(() => this.camera.state() === 'granted');
  readonly canRequest = computed(() => this.camera.state() === 'prompt');
  readonly canChange = computed(() => this.granted() || this.camera.state() === 'denied');

  refresh(): void { void this.camera.refresh(); }
  request(): void { void this.camera.request(); }
  openSettings(): void { void this.camera.openSettings(); }
}
