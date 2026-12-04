import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonSpinner } from '@ionic/angular/standalone';
import { AuthViewModel } from './auth.view-model';

@Component({
  imports: [FormsModule, IonButton, IonContent, IonInput, IonSpinner],
  providers: [AuthViewModel],
  template: `
    <ion-content class="ion-padding">
      <div class="login">
        <div class="mark">P</div>
        <h1>POSNEX</h1>
        <p class="muted">{{ vm.registering() ? 'Crea tu cuenta para registrar tu negocio.' : 'Entra con la misma cuenta que usas en la web.' }}</p>
        <form (ngSubmit)="vm.submit()">
          <ion-input name="email" type="email" label="Correo electrónico" labelPlacement="floating" fill="outline" autocomplete="email" [(ngModel)]="vm.email" />
          <ion-input name="password" type="password" label="Contraseña" labelPlacement="floating" fill="outline" [autocomplete]="vm.registering() ? 'new-password' : 'current-password'" [(ngModel)]="vm.password" />
          @if (vm.passwordHint()) { <p class="muted hint">{{ vm.passwordHint() }}</p> }
          @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
          <ion-button type="submit" expand="block" [disabled]="vm.busy()">
            @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { {{ vm.action() }} }
          </ion-button>
        </form>
        <ion-button expand="block" fill="clear" [disabled]="vm.busy()" (click)="vm.toggleMode()">
          {{ vm.registering() ? 'Ya tengo cuenta' : 'Crear una cuenta' }}
        </ion-button>
      </div>
    </ion-content>`,
  styles: `
    .login { max-width: 420px; margin: 12vh auto 0; }
    .mark { width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; background: #171614; color: #d5bd8d; font: 700 30px Georgia, serif; }
    form { display: grid; gap: 16px; margin: 24px 0 8px; }
    .hint { margin: -8px 0 0; font-size: 14px; }
    .error { margin: 0; padding: 0; }`
})
export class AuthPage {
  readonly vm = inject(AuthViewModel);
}
