import { inject, Injectable } from '@angular/core';
import { CameraPermissionService } from '../../services/camera-permission.service';
import { ScanFlowService, ScanResult } from '../../services/scan-flow.service';

@Injectable()
export class ScanButtonViewModel {
  private readonly flow = inject(ScanFlowService);
  private readonly camera = inject(CameraPermissionService);

  read(explain: () => Promise<boolean>): Promise<ScanResult> { return this.flow.read(explain); }
  openSettings(): void { void this.camera.openSettings(); }
}
