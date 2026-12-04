# POSNEX Móvil 0.4.0 (versión de prueba)

App Android hecha con Ionic + Angular y Capacitor. Es independiente de la PWA y usa la misma API.

Incluye:

- **Cuenta y negocios:** registro, inicio de sesión, alta y consulta de negocios.
- **Inventario:** alta, consulta, edición y eliminación de productos y categorías; entradas, salidas e historial de existencias; aviso de pocas existencias.
- **Compras a proveedores:** registrar, consultar, corregir proveedor o nota y cancelar. Al registrar suben las existencias y se actualiza el costo; al cancelar se restan.
- **Ventas:** registrar y consultar ventas en negocios de comercio. Los restaurantes usan comandas en la web, por eso no ven esta pestaña.
- **Cámara:** lectura de códigos de barras para buscar, dar de alta, comprar o vender.

## Arquitectura: MVVM

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| View | `src/app/features/**/*.page.ts` y `*.component.ts` | Pantalla, avisos y eventos. No llama a la API ni a los servicios. |
| ViewModel | `src/app/features/**/*.view-model.ts` | Estado de la pantalla (signals), validaciones y mensajes. No usa componentes de Ionic ni HTTP. |
| Model | `src/app/models`, `src/app/data` | Tipos de datos y repositorios que consumen la API. |
| Servicios | `src/app/services` | Sesión, navegación, permiso de cámara y lector de códigos. |
| Núcleo | `src/app/core` | Dirección de la API, guardas, interceptores, errores y lectura de importes y cantidades. |

La pantalla lee el ViewModel, el ViewModel usa un repositorio y solo el repositorio conoce las rutas de la API.

`npm run check:mvvm` revisa estas reglas en todos los archivos. También se ejecuta en `npm run android:sync`, así que no se puede generar el APK si una capa se salta a otra.

## Seguridad

- El token vive solo en memoria y se envía únicamente a la API de POSNEX. Al cerrar la app hay que volver a entrar.
- Si la sesión vence o se cierra, se destruyen las pantallas con datos y se regresa al inicio de sesión.
- La app valida los datos, pero la API decide: comprueba al dueño del negocio, las existencias y los totales.
- Compras, ventas, movimientos y altas de producto llevan un identificador de solicitud. Si se pierde la respuesta y se reintenta, no se duplican.
- Solo se permiten conexiones HTTPS, no hay copias de seguridad automáticas y Capacitor no escribe registros en el teléfono.

## API de terceros

Se definió Uber Direct para las entregas. **Todavía no está implementada en la app.** Cuando se integre, las llamadas y los secretos se quedarán en el backend.

## Instalar en un celular o emulador

La app usa la API publicada en `https://back-end-posnex-production.up.railway.app`, así que solo necesita internet.

El APK no se guarda en git; se genera con los pasos de abajo o se pide al equipo. Copia `POSNEX-movil-0.4.0-prueba.apk` al celular y ábrelo, o instálalo por cable con la depuración USB activada:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r POSNEX-movil-0.4.0-prueba.apk
```

La dirección de la API está en `src/app/core/api.config.ts`. La app solo permite conexiones HTTPS.

## Generar el APK

Requiere Android Studio (JDK 21 y Android SDK 36).

```powershell
npm install
npm run android:sync
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android; .\gradlew.bat assembleDebug
```

Resultado: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Permisos

| Permiso | Uso | Si se niega |
|---|---|---|
| `INTERNET` | Comunicación con la API. Se concede al instalar. | No aplica |
| `CAMERA` | Leer códigos de barras. Se pide al tocar Escanear. | Se escribe el código a mano o se abre Ajustes |

`ACCESS_NETWORK_STATE` también aparece en el APK: lo agregan las dependencias y no muestra aviso.

## Antes de publicar la versión final

- Generar un APK `release` firmado con una llave propia. La llave no se sube a git.
