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
        <section class="brand" aria-label="Colores del negocio">
          <p class="label">Colores de tu marca</p>
          <div class="palettes">
            @for (palette of vm.palettes; track palette.name) {
              <button type="button" class="swatch" [class.chosen]="vm.isChosen(palette)" [attr.aria-pressed]="vm.isChosen(palette)" (click)="vm.choose(palette)">
                <span class="dot" [style.background]="palette.primary"><span [style.background]="palette.secondary"></span></span>
                <small>{{ palette.name }}</small>
              </button>
            }
          </div>
          <div class="custom">
            <label>Principal <input type="color" name="primary" [(ngModel)]="vm.primaryColor" /></label>
            <label>Secundario <input type="color" name="secondary" [(ngModel)]="vm.secondaryColor" /></label>
          </div>
          <div class="preview" [style.background]="vm.primaryColor()">
            <span class="logo" [style.background]="vm.secondaryColor()" [style.color]="vm.primaryColor()">{{ vm.preview().slice(0, 1) }}</span>
            <strong [style.color]="vm.secondaryColor()">{{ vm.preview() }}</strong>
          </div>
        </section>
        @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
        <ion-button type="submit" expand="block" [disabled]="vm.busy()">
          @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Guardar negocio }
        </ion-button>
      </form>
    </ion-content>`,
  styles: `
    form { display: grid; gap: 16px; max-width: 480px; margin: 8px auto 0; } .error { margin: 0; padding: 0; }
    ion-list.list-md, ion-list.list-ios { margin: 0; }
    .brand { display: grid; gap: 12px; }
    .label { margin: 4px 0 0; font: 600 18px var(--posnex-display); }
    .palettes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .swatch { display: grid; justify-items: center; gap: 6px; padding: 10px 4px; border-radius: 10px; border: 2px solid transparent; background: var(--posnex-paper); color: var(--ion-text-color); font: inherit; }
    .swatch.chosen { border-color: var(--posnex-ink); }
    .swatch small { font-size: 12px; font-weight: 600; }
    .dot { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08); }
    .dot span { width: 14px; height: 14px; border-radius: 50%; }
    .custom { display: flex; gap: 16px; font-size: 14px; color: var(--posnex-muted); }
    .custom label { display: flex; align-items: center; gap: 8px; }
    .custom input { width: 44px; height: 34px; padding: 2px; border: 1px solid var(--posnex-line); border-radius: 10px; background: var(--posnex-paper); }
    .preview { display: flex; align-items: center; gap: 12px; padding: 18px; border-radius: 12px; }
    .preview .logo { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; font: 700 22px var(--posnex-display); }
    .preview strong { font: 600 20px var(--posnex-display); }`
})
export class NewBusinessPage {
  readonly vm = inject(NewBusinessViewModel);
}
