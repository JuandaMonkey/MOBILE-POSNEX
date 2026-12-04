import { inject, Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular/standalone';

/** Confirmación de la vista para acciones que no se deshacen. */
@Injectable({ providedIn: 'root' })
export class ConfirmDialog {
  private readonly alerts = inject(AlertController);

  async ask(header: string, message: string, action: string): Promise<boolean> {
    const alert = await this.alerts.create({
      header, message, buttons: [{ text: 'Volver', role: 'cancel' }, { text: action, role: 'destructive' }]
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'destructive';
  }
}
