# POSNEX Móvil 0.5.0 (versión de prueba)

App Android hecha con Ionic + Angular y Capacitor. Es independiente de la PWA y usa la misma API.

Incluye:

- **Cuenta y negocios:** registro, inicio de sesión, alta y consulta de negocios.
- **Inventario:** alta, consulta, edición y eliminación de productos y categorías; entradas, salidas e historial de existencias; aviso de pocas existencias.
- **Compras a proveedores:** registrar, consultar, corregir proveedor o nota y cancelar. Al registrar suben las existencias y se actualiza el costo; al cancelar se restan.
- **Ventas:** registrar y consultar ventas en negocios de comercio.
- **Restaurante:** comanda tipo menú por mesa, pedidos de cocina (a cocina, lista, servida) y cobro en caja en efectivo, tarjeta o transferencia.
- **Meseros:** el dueño los crea con usuario y contraseña, los pone en turno y elige si cobran en la mesa o en caja. El mesero entra con «Soy mesero» y solo ve sus comandas: crearlas, cambiarlas, servirlas y cobrarlas.
- **Pedidos de clientes:** generar y compartir un link con el menú; ver, aceptar, rechazar, cancelar y cobrar los pedidos que llegan. El cliente pide como invitado desde la web.
- **Cobros y entregas:** pago por transferencia (ver el comprobante, confirmarlo o rechazarlo) y la opción de pasar a recoger.
- **Notificaciones:** aviso cuando un cliente hace un pedido. Al tocarlo se abre ese pedido.
- **Cámara:** lectura de códigos de barras para buscar, dar de alta, comprar o vender.

## Arquitectura: MVVM

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| View | `src/app/features/**/*.page.ts` y `*.component.ts` | Pantalla, avisos y eventos. No llama a la API ni a los servicios. |
| ViewModel | `src/app/features/**/*.view-model.ts` | Estado de la pantalla (signals), validaciones y mensajes. No usa componentes de Ionic ni HTTP. |
| Model | `src/app/models`, `src/app/data` | Tipos de datos y repositorios que consumen la API. |
| Servicios | `src/app/services` | Sesión, navegación, permisos, lector de códigos, notificaciones y consulta periódica de pedidos. |
| Núcleo | `src/app/core` | Dirección de la API, guardas, interceptores, errores y lectura de importes y cantidades. |

La pantalla lee el ViewModel, el ViewModel usa un repositorio y solo el repositorio conoce las rutas de la API.

`npm run check:mvvm` revisa estas reglas en todos los archivos. También se ejecuta en `npm run android:sync`, así que no se puede generar el APK si una capa se salta a otra.

## Seguridad

- El token vive solo en memoria y se envía únicamente a la API de POSNEX. Al cerrar la app hay que volver a entrar.
- Si la sesión vence o se cierra, se destruyen las pantallas con datos y se regresa al inicio de sesión.
- La app valida los datos, pero la API decide: comprueba al dueño del negocio, las existencias y los totales.
- Compras, ventas, movimientos y altas de producto llevan un identificador de solicitud. Si se pierde la respuesta y se reintenta, no se duplican.
- Las notificaciones no llevan nombre, teléfono ni dirección del cliente. Al cerrar sesión, el teléfono deja de recibirlas.
- Solo se permiten conexiones HTTPS, no hay copias de seguridad automáticas y Capacitor no escribe registros en el teléfono.

## API de terceros

Se definió Uber Direct para las entregas. **Todavía no está implementada.** La app muestra una entrega simulada que calcula la API de POSNEX y que siempre se identifica como simulada: no se envía nada a Uber. Cuando se integre, las llamadas y los secretos se quedarán en el backend.

## Notificaciones

| Situación | Cómo llega el aviso |
|---|---|
| Con Firebase configurado | La API lo envía por Firebase Cloud Messaging, aunque la app esté cerrada. |
| Sin Firebase | La app consulta los pedidos cada 15 segundos y avisa solo mientras está abierta en un negocio. |

El proyecto de Firebase es `posnex-b4d3f` y el servidor publicado ya tiene su cuenta de servicio. Para activarlo en otra computadora o en otro proyecto:

1. Crear un proyecto en [Firebase](https://console.firebase.google.com) y registrar una app Android con el identificador `mx.posnex.movil`.
2. Descargar `google-services.json` y guardarlo en `android/app/`. No se sube a git.
3. Generar el APK otra vez.
4. Guardar la cuenta de servicio en la variable `Push__FirebaseServiceAccountJson` del servidor. Es secreta y nunca va en la app.

El link para pedir usa la dirección de la web que está en la variable `Push__PublicWebUrl` del servidor.

## Instalar en un celular o emulador

La app usa la API publicada en `https://back-end-posnex-production.up.railway.app`, así que solo necesita internet.

El APK no se guarda en git; se genera con los pasos de abajo o se pide al equipo. Copia `POSNEX-movil-0.5.0-prueba.apk` al celular y ábrelo, o instálalo por cable con la depuración USB activada:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r POSNEX-movil-0.5.0-prueba.apk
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
| `POST_NOTIFICATIONS` | Avisar de pedidos nuevos. Se pide al tocar Activar en Pedidos o desde la pantalla Permisos. Antes de Android 13 se concede al instalar. | Los pedidos se revisan en la pestaña Pedidos |
| `CAMERA` | Leer códigos de barras. Se pide al tocar Escanear. | Se escribe el código a mano o se abre Ajustes |

`ACCESS_NETWORK_STATE`, `WAKE_LOCK` y `com.google.android.c2dm.permission.RECEIVE` también aparecen en el APK. Los agregan las dependencias, los dos últimos para recibir notificaciones, y no muestran aviso.

## Antes de publicar la versión final

- Probar un aviso con la app cerrada usando una cuenta real y la API publicada.
- Generar un APK `release` firmado con una llave propia. La llave no se sube a git.
