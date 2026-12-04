import { Component, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { OrderAlertsService } from './services/order-alerts.service';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: `<ion-app><ion-router-outlet /></ion-app>`
})
export class App {
  constructor() {
    // Debe existir desde el arranque: la app pudo abrirse al tocar un aviso.
    inject(OrderAlertsService);
    inject(Router).events.subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      const login = event.urlAfterRedirects.startsWith('/login');
      if (login) this.closeOverlays();
      if (Capacitor.isNativePlatform()) this.styleStatusBar(login);
    });
  }

  /** Si la sesión vence con una ventana o un aviso abierto, no debe quedarse sobre el inicio de sesión. */
  private closeOverlays(): void {
    document.querySelectorAll('ion-modal').forEach(modal => { modal.canDismiss = true; void modal.dismiss(); });
    document.querySelectorAll<HTMLIonAlertElement | HTMLIonActionSheetElement>('ion-alert, ion-action-sheet').forEach(overlay => void overlay.dismiss());
  }

  /** Iconos claros sobre la barra oscura; el login tiene fondo claro y los necesita oscuros. */
  private styleStatusBar(login: boolean): void {
    // Un WebView antiguo deja la barra de estado fuera de la app, siempre con fondo claro.
    const behindBar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')) > 0;
    void SystemBars.setStyle({ style: login || !behindBar ? SystemBarsStyle.Light : SystemBarsStyle.Dark, bar: SystemBarType.StatusBar });
  }
}
