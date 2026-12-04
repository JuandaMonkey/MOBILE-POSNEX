import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToggle, IonToolbar } from '@ionic/angular/standalone';
import { ScanButtonComponent } from '../scan/scan-button.component';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { ProductFormViewModel } from './product-form.view-model';

@Component({
  imports: [FormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToggle, IonToolbar, LoadStateComponent, ScanButtonComponent],
  providers: [ProductFormViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/inventory" text="" /></ion-buttons>
      <ion-title>{{ vm.id ? 'Editar producto' : 'Nuevo producto' }}</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @if (!vm.categories().length) {
          <div class="state"><h2>Primero crea una categoría</h2><p>Cada producto pertenece a una categoría, por ejemplo Bebidas.</p><ion-button (click)="vm.showCategories()">Crear categoría</ion-button></div>
        } @else {
          <form class="form" (ngSubmit)="vm.save()">
            @if (vm.product(); as product) {
              @if (product.trackStock) {
                <ion-list lines="none"><ion-item button detail (click)="vm.showStock()"><ion-label><h2>Disponibles: {{ product.stock }}</h2><p>Ver movimientos o ajustar existencias</p></ion-label></ion-item></ion-list>
              }
            }
            <ion-input name="name" label="Nombre" labelPlacement="floating" fill="outline" [maxlength]="160" [(ngModel)]="vm.name" />
            <ion-input name="brand" label="Marca" labelPlacement="floating" fill="outline" [maxlength]="120" [(ngModel)]="vm.brand" />
            <ion-select name="category" label="Categoría" labelPlacement="floating" fill="outline" interface="action-sheet" cancelText="Cancelar" [(ngModel)]="vm.categoryId">
              @for (category of vm.categories(); track category.id) { <ion-select-option [value]="category.id">{{ category.name }}</ion-select-option> }
            </ion-select>
            <ion-input name="sku" label="SKU" labelPlacement="floating" fill="outline" [maxlength]="64" [(ngModel)]="vm.sku" />
            <div class="row">
              <ion-input name="barcode" label="Código de barras (opcional)" labelPlacement="floating" fill="outline" [maxlength]="64" [(ngModel)]="vm.barcode" />
              <app-scan-button (code)="vm.barcode.set($event)" />
            </div>
            <div class="row">
              <ion-input name="cost" label="Costo" labelPlacement="floating" fill="outline" inputmode="decimal" [maxlength]="13" [(ngModel)]="vm.cost" />
              <ion-input name="price" label="Precio" labelPlacement="floating" fill="outline" inputmode="decimal" [maxlength]="13" [(ngModel)]="vm.price" />
            </div>
            <ion-toggle name="trackStock" justify="space-between" [(ngModel)]="vm.trackStock">Controlar existencias</ion-toggle>
            @if (vm.trackStock()) {
              <div class="row">
                @if (!vm.id) { <ion-input name="initialStock" label="Existencia inicial" labelPlacement="floating" fill="outline" inputmode="numeric" [maxlength]="7" [(ngModel)]="vm.initialStock" /> }
                <ion-input name="minimumStock" label="Avisar al llegar a" labelPlacement="floating" fill="outline" inputmode="numeric" [maxlength]="7" [(ngModel)]="vm.minimumStock" />
              </div>
            }
            <ion-toggle name="isActive" justify="space-between" [(ngModel)]="vm.isActive">Producto activo</ion-toggle>
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            <ion-button type="submit" expand="block" [disabled]="vm.busy()">
              @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { Guardar producto }
            </ion-button>
            @if (vm.id) { <ion-button type="button" expand="block" fill="clear" color="danger" [disabled]="vm.busy()" (click)="remove()">Eliminar producto</ion-button> }
          </form>
        }
      </app-load-state>
    </ion-content>`
})
export class ProductFormPage {
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(ProductFormViewModel);

  ionViewWillEnter(): void { this.vm.load(); }

  async remove(): Promise<void> {
    if (await this.confirm.ask('Eliminar producto', `“${this.vm.product()?.name}” dejará de aparecer en el inventario. Sus compras y ventas anteriores se conservan.`, 'Eliminar')) this.vm.remove();
  }
}
