import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonListHeader, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { LoadStateComponent } from '../shared/load-state.component';
import { StockViewModel } from './stock.view-model';

@Component({
  imports: [DatePipe, FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonListHeader, IonSegment, IonSegmentButton, IonSpinner, IonTitle, IonToolbar, LoadStateComponent],
  providers: [StockViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button [defaultHref]="'/products/' + vm.id" text="" /></ion-buttons>
      <ion-title>Existencias</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        <form class="form ion-padding" (ngSubmit)="vm.register()">
          <div><h2>{{ vm.product()?.name }}</h2><p class="muted">Disponibles: {{ vm.product()?.stock }}</p></div>
          <ion-segment name="type" aria-label="Tipo de movimiento" [(ngModel)]="vm.type">
            <ion-segment-button value="Entry"><ion-label>Entrada</ion-label></ion-segment-button>
            <ion-segment-button value="Exit"><ion-label>Salida</ion-label></ion-segment-button>
          </ion-segment>
          <ion-input name="quantity" label="Cantidad" labelPlacement="floating" fill="outline" inputmode="numeric" [maxlength]="7" [(ngModel)]="vm.quantity" />
          <ion-input name="note" label="Motivo (opcional)" labelPlacement="floating" fill="outline" [maxlength]="250" [(ngModel)]="vm.note" />
          @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
          <ion-button type="submit" expand="block" [disabled]="vm.busy()">
            @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Registrar movimiento }
          </ion-button>
        </form>
        <ion-list lines="full">
          <ion-list-header>Movimientos</ion-list-header>
          @for (movement of vm.movements(); track movement.id) {
            <ion-item>
              <ion-label class="ion-text-wrap">
                <h2>{{ vm.label(movement) }}</h2>
                <p>{{ movement.createdAt | date: 'dd/MM/yyyy HH:mm' }}{{ movement.note ? ' · ' + movement.note : '' }}</p>
              </ion-label>
              <div slot="end" class="amount"><strong>{{ movement.type === 'Exit' ? '−' : '+' }}{{ movement.quantity }}</strong><small class="muted">Quedan {{ movement.stockAfter }}</small></div>
            </ion-item>
          } @empty { <p class="state">Sin movimientos registrados.</p> }
        </ion-list>
      </app-load-state>
    </ion-content>`,
  styles: `h2, p { margin: 0; } .amount { display: grid; justify-items: end; }`
})
export class StockPage {
  readonly vm = inject(StockViewModel);

  ionViewWillEnter(): void { this.vm.load(); }
}
