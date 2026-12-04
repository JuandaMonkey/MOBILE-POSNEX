import { Component, inject } from '@angular/core';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { shareSocialOutline } from 'ionicons/icons';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { OrderLinkViewModel } from './order-link.view-model';

@Component({
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, LoadStateComponent],
  providers: [OrderLinkViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/orders" text="" /></ion-buttons>
      <ion-title>Link para pedir</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        <div class="form">
          <p>Quien abra el link o escanee el código verá tu menú y podrá pedirte sin crear una cuenta.</p>
          @if (vm.exists()) {
            @if (vm.link()?.url; as url) {
              @if (vm.qr(); as qr) { <svg class="qr" role="img" aria-label="Código QR del link para pedir" shape-rendering="crispEdges" [attr.viewBox]="'0 0 ' + qr.size + ' ' + qr.size"><path [attr.d]="qr.path" /></svg> }
              <p class="link">{{ url }}</p>
              <ion-button expand="block" [disabled]="vm.busy()" (click)="vm.share()"><ion-icon slot="start" name="share-social-outline" />Compartir</ion-button>
            } @else { <p class="notice">El link existe, pero el servidor todavía no tiene la dirección de la página web.</p> }
          } @else { <ion-button expand="block" [disabled]="vm.busy()" (click)="vm.create()">Generar link</ion-button> }
          @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
          @if (vm.message()) { <p class="muted" role="status">{{ vm.message() }}</p> }
          @if (vm.exists()) {
            <ion-button expand="block" fill="outline" [disabled]="vm.busy()" (click)="replace()">Generar otro</ion-button>
            <ion-button expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="remove()">Desactivar</ion-button>
          }
        </div>
      </app-load-state>
    </ion-content>`,
  styles: `
    .qr { display: block; width: 100%; max-width: 260px; margin: 0 auto; border-radius: 12px; background: #fff; fill: #000; }
    .link { padding: 14px; border: 1px solid #dcd8cf; border-radius: 8px; background: #fff; overflow-wrap: anywhere; user-select: text; }`
})
export class OrderLinkPage {
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(OrderLinkViewModel);

  constructor() { addIcons({ shareSocialOutline }); this.vm.load(); }

  async replace(): Promise<void> {
    if (await this.confirm.ask('Generar otro link', 'El link actual dejará de funcionar.', 'Generar otro')) this.vm.create();
  }

  async remove(): Promise<void> {
    if (await this.confirm.ask('Desactivar link', 'Ya no recibirás pedidos con este link.', 'Desactivar')) this.vm.remove();
  }
}
