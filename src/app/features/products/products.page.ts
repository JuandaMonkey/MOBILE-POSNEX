import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { AlertController, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSearchbar, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barcodeOutline, cubeOutline } from 'ionicons/icons';
import { ProductsViewModel } from './products.view-model';

@Component({
  imports: [CurrencyPipe, IonBackButton, IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSearchbar, IonSpinner, IonTitle, IonToolbar],
  providers: [ProductsViewModel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/businesses" text="" /></ion-buttons>
        <ion-title>{{ vm.business()?.name }}</ion-title>
      </ion-toolbar>
      <ion-toolbar class="search"><ion-searchbar placeholder="Nombre, SKU o código de barras" [value]="vm.query()" (ionInput)="vm.search($event.detail.value ?? '')" /></ion-toolbar>
    </ion-header>
    <ion-content>
      @if (vm.loading()) { <div class="state"><ion-spinner /></div> }
      @else if (vm.error()) { <div class="state"><p role="alert">{{ vm.error() }}</p><ion-button (click)="vm.load()">Reintentar</ion-button></div> }
      @else {
        <ion-list lines="full">
          @for (product of vm.filtered(); track product.id) {
            <ion-item>
              <ion-label>
                <h2>{{ product.name }}</h2>
                <p>{{ product.sku }}{{ product.barcode ? ' · ' + product.barcode : '' }}</p>
                @if (product.trackStock) {
                  <ion-badge [color]="product.stock > product.minimumStock ? 'success' : 'warning'">{{ product.stock }} disponibles</ion-badge>
                }
              </ion-label>
              <strong slot="end">{{ product.price | currency: 'MXN' : 'symbol-narrow' }}</strong>
            </ion-item>
          } @empty {
            <div class="state"><ion-icon name="cube-outline" />
              @if (vm.query()) { <h2>Sin coincidencias</h2><p>No hay productos con “{{ vm.query() }}”.</p> }
              @else { <h2>Sin productos</h2><p>Agrégalos desde el inventario de POSNEX web.</p> }
            </div>
          }
        </ion-list>
      }
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button aria-label="Escanear código" (click)="scan()"><ion-icon name="barcode-outline" /></ion-fab-button>
      </ion-fab>
    </ion-content>`,
  styles: `
    ion-list { padding-bottom: 96px; }
    ion-fab { margin-bottom: var(--ion-safe-area-bottom, 0); }
    .search { --background: #f8f7f4; }`
})
export class ProductsPage {
  private readonly alerts = inject(AlertController);
  readonly vm = inject(ProductsViewModel);

  constructor() {
    addIcons({ barcodeOutline, cubeOutline });
    // El escáner devuelve el código leído en la URL.
    inject(ActivatedRoute).queryParamMap.pipe(takeUntilDestroyed())
      .subscribe(params => { const code = params.get('code'); if (code) this.vm.search(code); });
  }

  ionViewWillEnter(): void { this.vm.load(); }

  async scan(): Promise<void> {
    const step = await this.vm.scan(() => this.explain());
    if (step === 'denied' || step === 'unavailable') await this.offerManualEntry(step === 'denied');
  }

  private async explain(): Promise<boolean> {
    const alert = await this.alerts.create({
      header: 'Usar la cámara',
      message: 'POSNEX usa la cámara solo para leer códigos de barras. No guarda fotos ni videos.',
      buttons: [{ text: 'Ahora no', role: 'cancel' }, { text: 'Continuar', role: 'confirm' }]
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'confirm';
  }

  private async offerManualEntry(denied: boolean): Promise<void> {
    const alert = await this.alerts.create({
      header: denied ? 'Cámara sin permiso' : 'Escribe el código',
      message: denied
        ? 'Puedes escribir el código a mano o permitir la cámara en los ajustes del teléfono.'
        : 'La cámara no está disponible aquí. Escribe el código del producto.',
      inputs: [{ name: 'code', type: 'text', placeholder: 'Código de barras', attributes: { inputmode: 'numeric' } }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        ...(denied ? [{ text: 'Abrir ajustes', handler: () => { this.vm.openSettings(); } }] : []),
        { text: 'Buscar', handler: (data: { code?: string }) => { this.vm.search(data.code?.trim() ?? ''); } }
      ]
    });
    await alert.present();
  }
}
