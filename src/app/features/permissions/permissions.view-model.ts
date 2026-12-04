import { computed, inject, Injectable, Signal } from '@angular/core';
import { PermissionState } from '../../models/permission.model';
import { CameraPermissionService } from '../../services/camera-permission.service';
import { NotificationsService } from '../../services/notifications.service';

const LABELS: Record<PermissionState, string> = {
  unknown: 'Revisando…', prompt: 'Sin solicitar', granted: 'Permitido', denied: 'Denegado', unavailable: 'No disponible'
};

interface PermissionSource {
  readonly state: Signal<PermissionState>;
  refresh(): Promise<unknown>; request(): Promise<unknown>; openSettings(): Promise<void>;
}

@Injectable()
export class PermissionsViewModel {
  readonly camera = this.describe(inject(CameraPermissionService));
  readonly notifications = this.describe(inject(NotificationsService));

  refresh(): void { this.camera.refresh(); this.notifications.refresh(); }

  private describe(source: PermissionSource) {
    return {
      label: computed(() => LABELS[source.state()]),
      granted: computed(() => source.state() === 'granted'),
      canRequest: computed(() => source.state() === 'prompt'),
      canChange: computed(() => source.state() === 'granted' || source.state() === 'denied'),
      refresh: () => void source.refresh(),
      request: () => void source.request(),
      openSettings: () => void source.openSettings()
    };
  }
}
