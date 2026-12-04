import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'mx.posnex.movil',
  appName: 'POSNEX',
  webDir: 'dist/posnex-movil/browser',
  plugins: {
    // Las llamadas a la API salen por HTTP nativo, así que no dependen de CORS.
    CapacitorHttp: { enabled: true }
  }
};

export default config;
