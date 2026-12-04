import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.posnex.movil',
  appName: 'POSNEX',
  webDir: 'dist/posnex-movil/browser',
  // Sin registros: incluirían contraseñas y tokens de las llamadas a la API.
  loggingBehavior: 'none',
  plugins: {
    // Las llamadas a la API salen por HTTP nativo, así que no dependen de CORS.
    CapacitorHttp: { enabled: true },
    // Con la app abierta el aviso también se muestra.
    PushNotifications: { presentationOptions: ['badge', 'sound', 'alert'] },
    LocalNotifications: { smallIcon: 'ic_stat_posnex' }
  }
};

export default config;
