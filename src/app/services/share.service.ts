import { Injectable } from '@angular/core';
import { Share } from '@capacitor/share';

@Injectable({ providedIn: 'root' })
export class ShareService {
  /** Abre el menú de Android para enviar o copiar el link. Cerrarlo sin elegir no es un error. */
  async link(text: string, url: string): Promise<void> {
    try { await Share.share({ text, url, dialogTitle: 'Compartir link' }); } catch { /* Se canceló. */ }
  }
}
