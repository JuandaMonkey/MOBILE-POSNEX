# Estado actual y pasos de trabajo

La versión **`0.5.0`** ya implementa autenticación (dueño y meseros), negocios, inventario, categorías, movimientos de existencias, compras, ventas en comercios, operación de restaurante (comandas, cocina, caja, meseros), pedidos de clientes por link/QR, pagos por transferencia, entrega simulada, notificaciones FCM/locales con respaldo por polling y validación automática de MVVM (`npm run check:mvvm`).

El plan vigente se centra en **validar `0.5.0` en producción (Railway) y teléfono físico**, **probar notificaciones push con la app cerrada**, **firmar el APK `release`** y **sustituir la entrega simulada por la integración real con Uber Direct**.

| Paso | Actividad concreta | Estado | Entregable y comprobación |
|---|---|---|---|
| **1** | Definir contratos, modelos y arquitectura MVVM + Repository (`auth`, `businesses`, `products`, `categories`, `stock-movements`, `purchases`, `sales`, `restaurant`, `waiter`, `customer-order`, `push`). | **Terminada** | Verificación automática sin errores mediante `npm run check:mvvm`. |
| **2** | Implementar pantallas móviles de acceso, mesero (`/mesero`), negocios, inventario, compras, ventas, restaurante (`pos`, `comandas`, `waiters`), pedidos (`orders`, `order-link`, `payment-settings`), escáner y permisos. | **Terminada (en revisión responsiva)** | Pantallas en `src/app/features/`; pendiente comprobar **CA01** en `360`, `390` y `430 px` en las vistas nuevas. |
| **3** | Integrar notificaciones FCM (`@capacitor/push-notifications`), notificaciones locales, polling cada 15 s, enlace/QR de pedidos (`@capacitor/share`, `qrcode-generator`) y entrega simulada. | **Terminada (en revisión de producción)** | Evidencia inicial en `evidencia/10-pedidos-notificaciones.png`; pendiente probar aviso con app cerrada en Railway. |
| **4** | Validar el ciclo completo (`0.5.0`) con cuentas reales (dueño, mesero y cliente web) en la **API publicada en Railway**. | **Terminada** | Cuentas y flujos principales validados en operación real. En backend, suite `PedidoDeInvitadoServiceTests` (`CP-2026-001`) aprobada 11/11 en Debug y Release. |
| **5** | Probar **notificación push** con cuenta real, `google-services.json` y la API publicada en Railway. | **Terminada** | Notificaciones push verificadas en funcionamiento real sin exponer datos personales del cliente. |
| **6** | Repetir la suite de pruebas en **teléfonos Android físicos** (cuentas, cámara, red real, compartir link/QR y notificaciones). | **Terminada** | Funcionamiento completo confirmado en dispositivos físicos. |
| **7** | Generar y firmar el APK `release` (`POSNEX-movil-0.5.0-release.apk`) con llave propia del equipo y calcular su SHA-256. | **Pendiente** | APK `release` firmado (sin subir keystore ni `google-services.json` a Git) según [APP_MOVIL.md](APP_MOVIL.md). |
| **8** | Reemplazar la entrega simulada por la integración real con **Uber Direct** (credenciales en Railway, endpoints, webhook firmado e idempotente). | **Pendiente (siguiente incremento)** | Cotización, solicitud y seguimiento reales sin exponer secretos en el teléfono. |

# Orden y seguimiento

1. **Estado actual de `0.5.0`:** los **Pasos 1 a 6** ya están validados (incluyendo cuentas, notificaciones push y operación en dispositivos físicos, además de las 11 pruebas unitarias `CP-2026-001` en backend).
2. **Cierre de empaquetado:** ejecutar el **Paso 7** (APK `release` firmado con llave propia y `google-services.json` local) junto con la revisión responsiva final **CA01** (`360`, `390` y `430 px`) y actualización de [CURRENT_TASK.md](CURRENT_TASK.md).
3. **Siguiente incremento:** abordar el **Paso 8** (Uber Direct real) una vez liberado el APK `release` de `0.5.0`.

Para el seguimiento en el tablero del equipo, cada tarea debe registrar:

- **Estado:** pendiente, en proceso, en revisión o terminada.
- **Responsable:** integrante que la ejecuta.
- **Evidencia:** captura, huella SHA-256, respuesta de API o commit verificable.

# Riesgos y respuesta

| Riesgo | Respuesta |
|---|---|
| **Fallo de push FCM con la app cerrada en producción** | Verificar `google-services.json` local al compilar, `Push__FirebaseServiceAccountJson` en Railway, token FCM registrado tras login y permiso `POST_NOTIFICATIONS` concedido. |
| **Comportamiento distinto entre API local y Railway** | Probar flujos de `0.5.0` (restaurante, meseros, pedidos web, transferencias) directamente contra `https://back-end-posnex-production.up.railway.app/api/v1` antes de firmar el APK final. |
| **Cierre del WebView en segundo plano (Android 17 en emulador)** | Reproducir en dispositivo físico; si persiste, revisar manejo de ciclo de vida en Capacitor y recuperación tras reinicio de proceso. |
| **Exposición accidental de llaves, `google-services.json` o secretos** | Mantener keystore, `google-services.json`, `Push__FirebaseServiceAccountJson` y `ConnectionStrings__Posnex` fuera de Git; verificar `loggingBehavior: 'none'`. |
| **Confusión entre entrega simulada y Uber Direct real** | Mantener visible la etiqueta de entrega simulada hasta completar el Paso 8 con credenciales reales en backend. |

# Definición de terminado

La versión **`0.5.0`** se considerará terminada cuando se cumplan todas estas condiciones:

- Se hayan verificado los criterios vigentes (**CA01–CA16**) más los flujos nuevos de restaurante, meseros, pedidos por link/QR, transferencias y notificaciones, ejecutando `npm run check:mvvm` sin errores.
- El ciclo completo funcione contra la **API publicada en Railway** y persista en **Neon PostgreSQL**.
- Se haya comprobado la recepción de una **notificación push con la app cerrada** usando cuenta real y la API publicada.
- Se compruebe aislamiento entre cuentas y roles (dueño ajeno `404`/`403`, sin token `401`, mesero limitado a sus comandas).
- Se hayan repetido las pruebas clave en al menos un **teléfono Android físico**.
- El APK final esté generado en modo `release` y firmado con la llave propia del equipo.
- Toda funcionalidad no verificada o simulada (como **Uber Direct**) permanezca documentada explícitamente como pendiente/simulada.
