import { Component, inject, output } from '@angular/core';
import { AlertController, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barcodeOutline } from 'ionicons/icons';
import { ScanButtonViewModel } from './scan-button.view-model';

/** Botón para leer un código con la cámara o escribirlo si no hay permiso. */
@Component({
  selector: 'app-scan-button',
  imports: [IonButton, IonIcon],
  providers: [ScanButtonViewModel],
  template: `<ion-button type="button" fill="clear" aria-label="Escanear código" (click)="scan()"><ion-icon slot="icon-only" name="barcode-outline" /></ion-button>`
})
export class ScanButtonComponent {
  private readonly alerts = inject(AlertController);
  private readonly vm = inject(ScanButtonViewModel);
  readonly code = output<string>();

  constructor() { addIcons({ barcodeOutline }); }

  async scan(): Promise<void> {
    const result = await this.vm.read(() => this.explain());
    if (result.status === 'read') this.code.emit(result.code);
    else if (result.status !== 'cancelled') await this.offerManualEntry(result.status === 'denied');
  }

  private async explain(): Promise<boolean> {
    const alert = await this.alerts.create({
      header: 'Usar la cámara',
      message: 'POSNEX usa la cámara solo para leer códigos de barras. No guarda fotos ni videos.',
      buttons: [{ text: 'Ahora no', role: 'cancel' }, { text: 'Continuar', role: 'confirm' }]
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'confirm';
  }

  private async offerManualEntry(denied: boolean): Promise<void> {
    const alert = await this.alerts.create({
      header: denied ? 'Cámara sin permiso' : 'Escribe el código',
      message: denied
        ? 'Puedes escribir el código a mano o permitir la cámara en los ajustes del teléfono.'
        : 'La cámara no está disponible aquí. Escribe el código del producto.',
      inputs: [{ name: 'code', type: 'text', placeholder: 'Código de barras', attributes: { inputmode: 'numeric', maxlength: 64 } }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        ...(denied ? [{ text: 'Abrir ajustes', handler: () => { this.vm.openSettings(); } }] : []),
        { text: 'Usar código', handler: (data: { code?: string }) => { const code = data.code?.trim(); if (code) this.code.emit(code); } }
      ]
    });
    await alert.present();
  }
}
