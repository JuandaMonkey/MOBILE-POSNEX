import { Component, inject, NgZone, OnDestroy } from '@angular/core';
import { App } from '@capacitor/app';
import { PluginListenerHandle } from '@capacitor/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { PermissionsViewModel } from './permissions.view-model';

@Component({
  imports: [IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar],
  providers: [PermissionsViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Permisos</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <ion-list lines="full">
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>Cámara</h2><p>Lee códigos de barras para encontrar productos. Es opcional: sin ella puedes escribir el código.</p></ion-label>
          <ion-badge slot="end" [color]="vm.granted() ? 'success' : 'medium'">{{ vm.label() }}</ion-badge>
        </ion-item>
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>Internet</h2><p>Consulta tu cuenta, negocios y productos. Android lo concede al instalar.</p></ion-label>
        </ion-item>
      </ion-list>
      @if (vm.canRequest()) { <ion-button class="ion-margin" (click)="vm.request()">Permitir cámara</ion-button> }
      @if (vm.canChange()) { <ion-button class="ion-margin" fill="outline" (click)="vm.openSettings()">Cambiar en ajustes</ion-button> }
    </ion-content>`
})
export class PermissionsPage implements OnDestroy {
  readonly vm = inject(PermissionsViewModel);
  private readonly zone = inject(NgZone);
  // Al volver de los ajustes del teléfono el permiso pudo cambiar.
  private readonly resume: Promise<PluginListenerHandle> =
    App.addListener('resume', () => this.zone.run(() => this.vm.refresh()));

  ionViewWillEnter(): void { this.vm.refresh(); }
  ngOnDestroy(): void { void this.resume.then(handle => handle.remove()); }
}
