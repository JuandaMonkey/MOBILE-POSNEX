import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonIcon, IonInput, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { peopleOutline, storefrontOutline } from 'ionicons/icons';
import { AuthViewModel } from './auth.view-model';

@Component({
  imports: [FormsModule, IonButton, IonContent, IonIcon, IonInput, IonSpinner],
  providers: [AuthViewModel],
  template: `
    <ion-content>
      <div class="wrap">
        <header class="top"><span class="mark">P</span><span class="word">posnex<small>BUSINESS OS</small></span></header>
        <section class="hero">
          <span class="eyebrow">Tu cuenta POSNEX</span>
          <h1>Una cuenta,<br><em>todos tus negocios.</em></h1>
          <p>Inventario, ventas, comandas y pedidos en la palma de tu mano.</p>
        </section>
        <section class="card">
          <div class="tabs" role="tablist">
            <button type="button" role="tab" [attr.aria-selected]="vm.role() === 'owner'" (click)="vm.setRole('owner')"><ion-icon name="storefront-outline" /> Soy dueño</button>
            <button type="button" role="tab" [attr.aria-selected]="vm.role() === 'waiter'" (click)="vm.setRole('waiter')"><ion-icon name="people-outline" /> Soy mesero</button>
          </div>
          @if (vm.role() === 'waiter') {
            <span class="eyebrow">Acceso de mesero</span>
            <h2>Toma tus comandas</h2>
            <p class="muted">Entra con el usuario y la contraseña que te dio el encargado.</p>
          } @else {
            <span class="eyebrow">{{ vm.registering() ? 'Crear cuenta' : 'Iniciar sesión' }}</span>
            <h2>{{ vm.registering() ? 'Crea tu cuenta' : 'Bienvenido de nuevo' }}</h2>
            <p class="muted">{{ vm.registering() ? 'Regístrate para dar de alta tu negocio.' : 'Entra con el correo y la contraseña de tu cuenta.' }}</p>
          }
          <form (ngSubmit)="vm.submit()">
            @if (vm.role() === 'waiter') {
              <ion-input name="user" type="text" label="Usuario" labelPlacement="floating" fill="outline" autocomplete="username" autocapitalize="off" [spellcheck]="false" [(ngModel)]="vm.email" />
            } @else {
              <ion-input name="email" type="email" label="Correo electrónico" labelPlacement="floating" fill="outline" autocomplete="email" [(ngModel)]="vm.email" />
            }
            <ion-input name="password" type="password" label="Contraseña" labelPlacement="floating" fill="outline" [autocomplete]="vm.registering() ? 'new-password' : 'current-password'" [(ngModel)]="vm.password" />
            @if (vm.passwordHint()) { <p class="muted hint">{{ vm.passwordHint() }}</p> }
            @if (vm.error()) { <p class="error" role="alert">{{ vm.error() }}</p> }
            <ion-button type="submit" expand="block" [disabled]="vm.busy()">
              @if (vm.busy()) { <ion-spinner name="crescent" /> } @else { {{ vm.role() === 'waiter' ? 'Entrar a mis mesas' : vm.action() }} }
            </ion-button>
          </form>
          @if (vm.role() === 'owner') {
            <ion-button expand="block" fill="clear" [disabled]="vm.busy()" (click)="vm.toggleMode()">
              {{ vm.registering() ? 'Ya tengo cuenta' : '¿No tienes cuenta? Crear cuenta' }}
            </ion-button>
          }
        </section>
      </div>
    </ion-content>`,
  styles: `
    .wrap { max-width: 480px; margin: 0 auto; padding: calc(18px + var(--ion-safe-area-top, 0px)) 18px calc(24px + var(--ion-safe-area-bottom, 0px)); }
    .top { display: flex; align-items: center; gap: 10px; }
    .mark { width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center; background: #181714; color: #d5bd8d; font: 700 21px var(--posnex-display); }
    .word { font: 700 20px var(--posnex-display); letter-spacing: -0.8px; display: grid; line-height: 1; color: #222; }
    .word small { font: 700 8px var(--ion-font-family); letter-spacing: 1.6px; color: #9a978e; margin-top: 3px; }
    .hero { padding: 34px 2px 26px; }
    h1 { font: 500 40px/1.05 var(--posnex-display); letter-spacing: -1.2px; margin: 12px 0 12px; color: #25241f; }
    h1 em { color: #b39565; font-style: italic; }
    .hero p { color: #928f87; margin: 0; font-size: 14px; line-height: 1.5; }
    .card { background: #fff; border: 1px solid var(--posnex-line); border-radius: 12px; padding: 18px 16px 10px; }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; margin-bottom: 18px; border-radius: 10px; background: #f1efea; }
    .tabs button { display: flex; align-items: center; justify-content: center; gap: 7px; min-height: 42px; border: 0; border-radius: 8px; background: transparent; color: #8f8b82; font: 600 14px var(--ion-font-family); }
    .tabs button[aria-selected=true] { background: #fff; color: #25241f; box-shadow: 0 1px 3px rgba(28, 27, 24, 0.12); }
    h2 { font: 500 26px var(--posnex-display); letter-spacing: -0.6px; margin: 8px 0 4px; }
    .card > p { margin: 0; font-size: 14px; }
    form { display: grid; gap: 14px; margin: 18px 0 6px; }
    .hint { margin: -6px 0 0; font-size: 13px; }
    .error { margin: 0; padding: 0; }`
})
export class AuthPage {
  readonly vm = inject(AuthViewModel);

  constructor() { addIcons({ peopleOutline, storefrontOutline }); }
}
