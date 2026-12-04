import { Component, inject } from '@angular/core';
import { AlertController, IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, createOutline, trashOutline } from 'ionicons/icons';
import { Category } from '../../models/category.model';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoadStateComponent } from '../shared/load-state.component';
import { CategoriesViewModel } from './categories.view-model';

@Component({
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonTitle, IonToolbar, LoadStateComponent],
  providers: [CategoriesViewModel],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/business/inventory" text="" /></ion-buttons>
      <ion-title>Categorías</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-load-state [loading]="vm.loading()" [error]="vm.loadError()" (retry)="vm.load()">
        @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
        <ion-list lines="full">
          @for (category of vm.categories(); track category.id) {
            <ion-item>
              <ion-label>{{ category.name }}</ion-label>
              <ion-buttons slot="end">
                <ion-button [attr.aria-label]="'Editar ' + category.name" [disabled]="vm.busy()" (click)="edit(category)"><ion-icon slot="icon-only" name="create-outline" /></ion-button>
                <ion-button color="danger" [attr.aria-label]="'Eliminar ' + category.name" [disabled]="vm.busy()" (click)="remove(category)"><ion-icon slot="icon-only" name="trash-outline" /></ion-button>
              </ion-buttons>
            </ion-item>
          } @empty { <div class="state"><h2>Sin categorías</h2><p>Toca el botón + para crear la primera.</p></div> }
        </ion-list>
      </app-load-state>
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Nueva categoría" [disabled]="vm.busy()" (click)="edit()"><ion-icon name="add-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`
})
export class CategoriesPage {
  private readonly alerts = inject(AlertController);
  private readonly confirm = inject(ConfirmDialog);
  readonly vm = inject(CategoriesViewModel);

  constructor() { addIcons({ addOutline, createOutline, trashOutline }); }

  ionViewWillEnter(): void { this.vm.load(); }

  async edit(category?: Category): Promise<void> {
    const alert = await this.alerts.create({
      header: category ? 'Editar categoría' : 'Nueva categoría',
      inputs: [{ name: 'name', type: 'text', value: category?.name ?? '', placeholder: 'Nombre', attributes: { maxlength: 80 } }],
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Guardar', handler: (data: { name: string }) => { this.vm.save(data.name, category); } }]
    });
    await alert.present();
  }

  async remove(category: Category): Promise<void> {
    if (await this.confirm.ask('Eliminar categoría', `Se eliminará “${category.name}”. Solo es posible si no tiene productos.`, 'Eliminar')) this.vm.remove(category);
  }
}
