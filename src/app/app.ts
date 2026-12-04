import { Component, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  template: `<ion-app><ion-router-outlet /></ion-app>`
})
export class App {
  constructor() {
    if (!Capacitor.isNativePlatform()) return;
    // Iconos claros sobre la barra oscura; el login tiene fondo claro y los necesita oscuros.
    inject(Router).events.subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      const style = event.urlAfterRedirects.startsWith('/login') ? SystemBarsStyle.Light : SystemBarsStyle.Dark;
      void SystemBars.setStyle({ style, bar: SystemBarType.StatusBar });
    });
  }
}
