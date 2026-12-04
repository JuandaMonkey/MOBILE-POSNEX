import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonRadio, IonRadioGroup, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { NewBusinessViewModel } from './new-business.view-model';

@Component({
  imports: [FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonRadio, IonRadioGroup, IonSpinner, IonTitle, IonToolbar],
  providers: [NewBusinessViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
      <ion-title>Nuevo negocio</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <form (ngSubmit)="vm.save()">
        <ion-input name="name" label="Nombre del negocio" labelPlacement="floating" fill="outline" [maxlength]="120" [(ngModel)]="vm.name" />
        <ion-list lines="full">
          <ion-radio-group name="type" aria-label="Tipo de negocio" [(ngModel)]="vm.type">
            <ion-item><ion-radio value="Ecommerce">Comercio electrónico</ion-radio></ion-item>
            <ion-item><ion-radio value="Restaurant">Restaurante</ion-radio></ion-item>
          </ion-radio-group>
        </ion-list>
        @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
        <ion-button type="submit" expand="block" [disabled]="vm.busy()">
          @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Guardar negocio }
        </ion-button>
      </form>
    </ion-content>`,
  styles: `form { display: grid; gap: 16px; max-width: 480px; margin: 8px auto 0; } .error { margin: 0; padding: 0; }`
})
export class NewBusinessPage {
  readonly vm = inject(NewBusinessViewModel);
}
