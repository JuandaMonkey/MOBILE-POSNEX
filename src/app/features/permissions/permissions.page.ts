import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { PermissionsViewModel } from './permissions.view-model';

@Component({
  imports: [IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonTitle, IonToolbar, NgTemplateOutlet],
  providers: [PermissionsViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Permisos</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <ion-list lines="full">
        <ng-container *ngTemplateOutlet="row; context: { $implicit: vm.notifications, title: 'Notificaciones',
          reason: 'Te avisan cuando un cliente hace un pedido. Son opcionales: sin ellas puedes revisar la pestaña Pedidos.' }" />
        <ng-container *ngTemplateOutlet="row; context: { $implicit: vm.camera, title: 'Cámara',
          reason: 'Lee códigos de barras para encontrar productos. Es opcional: sin ella puedes escribir el código.' }" />
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>Internet</h2><p>Consulta y guarda tu cuenta, inventario, compras, ventas y pedidos. Android lo concede al instalar.</p></ion-label>
        </ion-item>
      </ion-list>
      <ng-template #row let-permission let-title="title" let-reason="reason">
        <ion-item>
          <ion-label class="ion-text-wrap"><h2>{{ title }}</h2><p>{{ reason }}</p>
            @if (permission.canRequest()) { <ion-button size="small" [attr.aria-label]="'Permitir ' + title" (click)="permission.request()">Permitir</ion-button> }
            @if (permission.canChange()) { <ion-button size="small" fill="outline" [attr.aria-label]="'Cambiar ' + title + ' en ajustes'" (click)="permission.openSettings()">Cambiar en ajustes</ion-button> }
          </ion-label>
          <ion-badge slot="end" [color]="permission.granted() ? 'success' : 'medium'">{{ permission.label() }}</ion-badge>
        </ion-item>
      </ng-template>
    </ion-content>`
})
export class PermissionsPage {
  readonly vm = inject(PermissionsViewModel);

  ionViewWillEnter(): void { this.vm.refresh(); }
}
