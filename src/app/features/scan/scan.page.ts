import { Component, inject } from '@angular/core';
import { IonButton, IonContent } from '@ionic/angular/standalone';
import { ScanViewModel } from './scan.view-model';

@Component({
  imports: [IonButton, IonContent],
  providers: [ScanViewModel],
  template: `
    <ion-content [scrollY]="false">
      <div class="overlay">
        <p>Apunta al código de barras</p>
        <div class="frame"></div>
        @if (vm.error()) { <p role="alert">{{ vm.error() }}</p> }
        <ion-button color="light" (click)="vm.close()">Cancelar</ion-button>
      </div>
    </ion-content>`,
  styles: `
    :host, ion-content { --background: transparent; background: transparent; }
    .overlay { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; }
    p { margin: 0 24px; padding: 8px 14px; border-radius: 8px; background: rgba(0, 0, 0, .65); color: #fff; text-align: center; }
    .frame { width: 78%; max-width: 340px; height: 180px; border: 3px solid #d5bd8d; border-radius: 16px; }`
})
export class ScanPage {
  readonly vm = inject(ScanViewModel);

  ionViewDidEnter(): void {
    document.documentElement.classList.add('scanning');
    void this.vm.start();
  }

  ionViewWillLeave(): void {
    document.documentElement.classList.remove('scanning');
    void this.vm.stop();
  }
}
