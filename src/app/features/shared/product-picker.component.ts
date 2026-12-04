import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { IonButton, IonIcon, IonItem, IonLabel, IonList } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircleOutline, removeCircleOutline } from 'ionicons/icons';
import { Product } from '../../models/product.model';
import { LoadStateComponent } from './load-state.component';
import { OrderDraftViewModel } from './order-draft.view-model';

/** Lista para elegir productos y cantidades. Su estado vive en el ViewModel de la pantalla. */
@Component({
  selector: 'app-product-picker',
  imports: [CurrencyPipe, IonButton, IonIcon, IonItem, IonLabel, IonList, LoadStateComponent],
  template: `
    <app-load-state [loading]="vm().loading()" [error]="vm().loadError()" (retry)="vm().load()">
      <ion-list lines="full">
        @for (product of vm().filtered(); track product.id) {
          <ion-item>
            <ion-label class="ion-text-wrap">
              <h2>{{ product.name }}</h2>
              <p>{{ vm().amount(product) | currency: 'MXN' : 'symbol-narrow' }}{{ product.trackStock ? ' · Disponibles: ' + product.stock : '' }}</p>
            </ion-label>
            <div slot="end" class="stepper">
              <ion-button fill="clear" [attr.aria-label]="'Quitar uno de ' + product.name" [disabled]="!vm().quantity(product)" (click)="vm().change(product, -1)"><ion-icon slot="icon-only" name="remove-circle-outline" /></ion-button>
              <input #field type="text" inputmode="numeric" maxlength="7" [attr.aria-label]="'Cantidad de ' + product.name" [value]="vm().quantity(product)" (focus)="field.select()" (change)="type(product, field)">
              <ion-button fill="clear" [attr.aria-label]="'Agregar uno de ' + product.name" [disabled]="!vm().canAdd(product)" (click)="vm().change(product, 1)"><ion-icon slot="icon-only" name="add-circle-outline" /></ion-button>
            </div>
          </ion-item>
        } @empty {
          <div class="state">
            @if (vm().query()) { <h2>Sin coincidencias</h2><p>No hay productos con “{{ vm().query() }}”.</p> }
            @else { <h2>Sin productos</h2><p>Agrégalos primero en Inventario.</p> }
          </div>
        }
      </ion-list>
    </app-load-state>`,
  styles: `
    .stepper { display: flex; align-items: center; }
    .stepper ion-button { margin: 0; --padding-start: 6px; --padding-end: 6px; }
    input { width: 48px; height: 40px; border: 1px solid #cbc7bf; border-radius: 6px; background: transparent; color: inherit; font: inherit; text-align: center; }`
})
export class ProductPickerComponent {
  readonly vm = input.required<OrderDraftViewModel>();

  constructor() { addIcons({ addCircleOutline, removeCircleOutline }); }

  type(product: Product, field: HTMLInputElement): void { field.value = String(this.vm().type(product, field.value)); }
}
