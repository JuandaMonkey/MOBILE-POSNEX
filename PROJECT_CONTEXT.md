# Qué es POSNEX y qué problema resuelve

POSNEX es un sistema pensado para micro y pequeños negocios, como tiendas, perfumerías, restaurantes, etc. Busca que un propietario (y su personal autorizado, como meseros) pueda administrar su comercio desde un celular sin depender de una computadora todo el tiempo.

La app móvil comenzó en `0.3.0` con cuenta, inicio de sesión, negocios y lectura de códigos de barras; en `0.4.0` incorporó inventario, compras y ventas en comercios; y en la versión actual (**`0.5.0`**, versión de prueba) sumó **operación de restaurante (comandas por mesa, cocina, caja y meseros), pedidos de clientes por link/QR, pagos por transferencia con comprobante, entrega simulada y notificaciones push/locales**.

La base tecnológica del proyecto utiliza:

- **Ionic 8 (`^8.8.21`) con Angular 20 (`^20.3.0`)** para la interfaz móvil, bajo arquitectura **MVVM** verificada automáticamente con `npm run check:mvvm`.
- **Capacitor 8 (`^8.6.3`)** para empaquetar la app Android (`mx.posnex.movil`, `versionCode 5`, `versionName "0.5.0"`), usar la cámara (`@capacitor-mlkit/barcode-scanning` `^8.2.2`), compartir enlaces (`@capacitor/share` `^8.0.3`), generar QR (`qrcode-generator` `^2.0.4`), recibir notificaciones (`@capacitor/push-notifications` `^8.1.3` y `@capacitor/local-notifications` `^8.3.1`) y ejecutar peticiones mediante `CapacitorHttp` nativo.
- **ASP.NET Core** para la API REST (`/api/v1`), publicada en **Railway** (`https://back-end-posnex-production.up.railway.app`).
- **PostgreSQL** para persistencia de datos, alojado en **Neon** (la app móvil nunca se conecta directo a la base de datos).
- **Firebase Cloud Messaging (FCM)** (proyecto `posnex-b4d3f`) para avisos de pedidos nuevos con la app cerrada, con respaldo por consulta periódica cada 15 segundos cuando no hay Firebase configurado.

> La entrega móvil es una app Android distribuida como APK. La arquitectura, compilación, notificaciones y permisos están documentados en [APP_MOVIL.md](APP_MOVIL.md) y los criterios base en [CURRENT_TASK.md](CURRENT_TASK.md).

# Objetivo y usuarios

**Objetivo:** completar, verificar y estabilizar desde el celular la operación integral de comercios y restaurantes: cuentas, negocios, inventario, compras, ventas, comandas de restaurante, gestión de meseros, pedidos de clientes web y avisos en tiempo real, manteniendo aislamiento por usuario/rol y consistencia en el servidor.

**Usuarios principales:**
- **Propietario de negocio (comercio o restaurante):** administra su negocio, inventario, compras, ventas, pedidos de clientes, configuración de pagos y meseros desde Android (API 24 / Android 7.0 o posterior).
- **Mesero:** ingresa mediante «Soy mesero» (`/mesero`, guarda `requireWaiter`), consulta únicamente sus comandas asignadas y puede crearlas, modificarlas, enviarlas a cocina, servirlas y cobrarlas (en mesa o caja según configuración del dueño).
- **Cliente final (invitado web):** realiza pedidos desde el enlace o QR compartido por el negocio sin requerir cuenta en la app móvil.

# Reglas del incremento

1. Para crear o consultar un negocio, el propietario debe iniciar sesión; el token vive solo en memoria y las rutas privadas están protegidas por guardas (`requireAuth`, `requireBusiness`, `requireStore`, `requireRestaurant`, `requireWaiter`).
2. Cada negocio y comanda queda asociado a su propietario/mesero y la API valida esa relación (rechazando accesos ajenos con `404` o `403`, y sin token con `401`).
3. Toda la comunicación con datos pasa por la API en PostgreSQL mediante HTTPS (`CapacitorHttp` habilitado y `loggingBehavior: 'none'`).
4. Ningún formulario muestra éxito hasta recibir confirmación del servidor; si la petición supera `20 000 ms` (`REQUEST_TIMEOUT_MS`), se trata como falla de conexión.
5. Los campos obligatorios se validan en el ViewModel y los errores del servidor se traducen en mensajes claros en pantalla.
6. Las credenciales, cadenas de conexión, `google-services.json`, `Push__FirebaseServiceAccountJson` y llaves de firma (`release`) no se suben al repositorio ni aparecen en capturas; `android:allowBackup="false"` impide respaldos automáticos.
7. Las existencias solo cambian mediante movimientos, compras y ventas, y la API calcula y valida el resultado (incluyendo impedir ventas mayores al stock disponible).
8. Una compra registrada no se borra: se cancela y queda en el historial; no se permite cancelar una compra si sus existencias ya fueron utilizadas.
9. Las operaciones críticas (altas de producto, movimientos de stock, compras y ventas) envían un `clientRequestId` generado por `RequestKey` (`crypto.randomUUID()`) para que un reintento tras pérdida de conexión no duplique registros.
10. Las notificaciones (`POST_NOTIFICATIONS` opcional) no incluyen nombre, teléfono ni dirección del cliente; `firebase_messaging_auto_init_enabled="false"` impide registrar el teléfono antes de iniciar sesión y aceptar avisos, y al cerrar sesión se detienen las notificaciones.
11. Los datos simulados (como la entrega simulada calculada por la API en lugar de Uber Direct) deben identificarse siempre como simulados y no cuentan como integración real.

# Decisiones aprobadas, implementadas y pendientes

| Estado | Decisión | Justificación o siguiente revisión |
|---|---|---|
| **Implementada (0.3.0 - 0.5.0)** | App Android independiente de la PWA con Ionic 8, Angular 20 y Capacitor 8, reutilizando la API de Railway. | Permite instalación directa por APK, acceso nativo a cámara y notificaciones push, compartiendo cuentas y datos con la web. |
| **Implementada y automatizada** | Arquitectura MVVM estricta (`View`, `ViewModel`, `Model`, `Servicios`, `Núcleo`) + patrón Repository. | `npm run check:mvvm` valida las reglas en todos los `.ts` y bloquea `npm run android:sync` si una capa se salta a otra. |
| **Implementada (0.4.0)** | Módulos de inventario, categorías, movimientos de existencias, compras (con cancelación controlada) y ventas para comercios. | Cubre la operación diaria de comercios; las ventas de mostrador se restringen con `requireStore`. |
| **Implementada (0.5.0)** | Módulo de restaurante (comandas por mesa, cocina, caja) y rol de meseros (`/mesero`). | Permite operar restaurantes desde el celular sin depender de la web; rutas protegidas con `requireRestaurant` y `requireWaiter`. |
| **Implementada (0.5.0)** | Pedidos de clientes por link/QR, pagos por transferencia con comprobante y opción pasar a recoger. | Amplía el canal de venta mediante enlace web (`Push__PublicWebUrl`) y validación manual de transferencias. |
| **Implementada y verificada (0.5.0)** | Notificaciones FCM (`posnex-b4d3f`) + fallback por polling cada 15 s y privacidad reforzada. | Validado en producción/dispositivo físico: las notificaciones push funcionan correctamente sin exponer datos personales del cliente. |
| **Implementada y verificada (0.5.0)** | Cuentas, operación en comercio/restaurante, pedidos web y pruebas en **dispositivos físicos**. | Confirmado el funcionamiento de cuentas y flujos principales en teléfonos físicos; en backend, `PedidoDeInvitadoServiceTests` (`CP-2026-001`) aprobó 11/11 en Debug y Release. |
| **Implementada (0.4.0 - 0.5.0)** | Idempotencia con `RequestKey` (`clientRequestId`), `CapacitorHttp` nativo y `loggingBehavior: 'none'`. | Evita duplicados ante reintentos de red, elimina problemas de CORS en nativo y evita filtrar tokens o contraseñas en logs. |
| **Aprobada, simulada en 0.5.0** | **Uber Direct** para entregas: actualmente la app muestra una entrega simulada calculada por la API (sin enviar nada a Uber). | Sigue pendiente: faltan credenciales de Uber Direct, integración real en backend y verificación de webhooks firmados. |
| **Pendiente de cierre** | Firma **release** del APK final con llave propia y alineación documental de [CURRENT_TASK.md](CURRENT_TASK.md). | El APK de distribución final requiere firma `release` (la llave no se sube a Git). |
| **Fuera de alcance / futuro** | Modo sin conexión (offline), descuentos/clientes/pagos combinados avanzados, impresión física de tickets, cobro real con tarjeta y publicación en Google Play. | Se retomarán cuando la versión `0.5.0` esté estabilizada y validada en producción y dispositivo físico. |

# Restricciones y limitaciones conocidas

- La app requiere Android 7.0 (API 24) o posterior y conexión a internet; sin red no permite iniciar sesión ni operar.
- Al mantenerse el token únicamente en memoria, cerrar la app o sufrir un cierre del proceso obliga a iniciar sesión nuevamente.
- En pruebas previas (`0.3.0`) en emulador Pixel 7 con Android 17, el componente WebView del sistema presentó cierres al dejar la app en segundo plano.
- Sin `google-services.json` compilado en el APK o sin cuenta de servicio FCM en el servidor, las notificaciones solo funcionan mediante polling cada 15 s con la app abierta en un negocio.
- La entrega con Uber Direct sigue simulada por la API de POSNEX; no realiza envíos reales ni cotizaciones reales con Uber.
- El APK generado actualmente está firmado con certificado de depuración, lo que provoca avisos de app desconocida y de Google Play Protect al instalarlo manualmente.
- [CURRENT_TASK.md](CURRENT_TASK.md) aún conserva criterios redactados hasta `0.4.0` (CA01–CA16) y menciona que las comandas siguen solo en la web, por lo que requiere alineación documental con `0.5.0` en la siguiente revisión de tareas.
