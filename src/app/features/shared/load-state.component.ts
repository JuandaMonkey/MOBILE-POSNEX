import { Component, input, output } from '@angular/core';
import { IonButton, IonSpinner } from '@ionic/angular/standalone';

/** Muestra la carga o el error; si no hay ninguno, muestra el contenido. */
@Component({
  selector: 'app-load-state',
  imports: [IonButton, IonSpinner],
  template: `
    @if (loading()) { <div class="state"><ion-spinner aria-label="Cargando" /></div> }
    @else if (error()) { <div class="state"><p role="alert">{{ error() }}</p><ion-button (click)="retry.emit()">Reintentar</ion-button></div> }
    @else { <ng-content /> }`
})
export class LoadStateComponent {
  readonly loading = input.required<boolean>();
  readonly error = input.required<string>();
  readonly retry = output<void>();
}
