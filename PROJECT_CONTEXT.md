
# Qué es POSNEX y qué problema resuelve

POSNEX es un sistema pensado para micro y pequeños negocios, como tiendas, perfumerías y restaurantes. Buscamos que un dueño pueda administrar su comercio desde un celular sin depender de una computadora todo el tiempo.

La app empezó con la cuenta y el negocio. Ahora también maneja inventario, compras a proveedores, ventas y los pedidos que hacen los clientes con un link. Más adelante se podrían agregar herramientas diferentes para cada giro.

La base de trabajo descrita para el proyecto utiliza:

- **Ionic 8 con Angular 20** para la interfaz, con arquitectura MVVM.
- **Capacitor 8** para generar la app Android y usar la cámara.
- **ASP.NET Core** para la API, publicada en Railway.
- **PostgreSQL** para almacenar datos, alojado en Neon.

En este incremento nos enfocaremos en que la interfaz sea cómoda en un teléfono y que guarde la información mediante la API.

> La entrega móvil es una app Android que se instala con un APK. La arquitectura y las instrucciones están en [APP_MOVIL.md](APP_MOVIL.md).

# Objetivo y usuarios

**Objetivo:** completar y comprobar desde el celular el registro, el inicio de sesión, el alta de negocio y el control de su inventario, sus compras y sus ventas.

**Usuario principal:** propietario de un negocio que entra desde su teléfono. Debe poder llenar los formularios, identificar errores y regresar a su información sin volver a registrar el comercio.

# Reglas del incremento

1. Para crear o consultar un negocio, el propietario debe iniciar sesión.
2. Cada negocio debe quedar asociado a su propietario y la API debe validar esa relación.
3. Los datos se guardan en PostgreSQL a través de la API; el celular no se conecta directamente a la base de datos.
4. Un formulario no debe mostrar que guardó correctamente hasta recibir confirmación del servidor.
5. Los campos obligatorios deben validarse y los errores deben explicarse en la pantalla.
6. Las credenciales y cadenas de conexión no se suben al repositorio ni aparecen en capturas.
7. Las existencias solo cambian con movimientos, compras y ventas, y la API calcula el resultado.
8. Una compra registrada no se borra: se cancela y queda en el historial.
9. Reintentar una compra o una venta no debe duplicarla.
10. Los datos simulados pueden usarse para diseñar pantallas, pero no cuentan como evidencia de persistencia real.

# Decisiones aprobadas y pendientes

| Estado | Decisión | Justificación o siguiente revisión |
|---|---|---|
| **Aprobada para el incremento** | Priorizar registro, inicio de sesión y creación de negocio desde el celular. | Es la base necesaria antes de agregar módulos de ventas. |
| **Aprobada para el incremento** | Crear una app Android con Ionic y Capacitor, y reutilizar la API existente. | Se puede instalar y usar la cámara. La web y la app comparten cuentas y datos. |
| **Aprobada para el incremento** | Usar MVVM y repositorios en la app. | Separa las pantallas, su lógica y las llamadas a la API. `npm run check:mvvm` lo comprueba. |
| **Aprobada para el incremento** | Agregar inventario, compras a proveedores y ventas. | Son las tareas diarias mínimas del negocio. |
| **Aprobada para el incremento** | Recibir pedidos de clientes invitados con un link y avisar con notificaciones. | El cliente no necesita cuenta ni instalar la app. La entrega es simulada y se identifica como tal. |
| **Aprobada para el incremento** | Enviar los avisos con Firebase Cloud Messaging. | Es el servicio de Android para avisar con la app cerrada. El proyecto es `posnex-b4d3f`. |
| **Aprobada, sin implementar** | Usar Uber Direct como API de terceros para las entregas. | Se conectará desde el backend para no exponer credenciales en el teléfono. |
| **Aprobada para el incremento** | Comprobar persistencia y permisos con datos reales. | La pantalla por sí sola no demuestra que el negocio quedó guardado. |
| **Confirmada en código** | Contratos, nombres de rutas y campos exactos de registro, sesión y negocio. | Se tomaron del backend y están resumidos en [CURRENT_TASK.md](CURRENT_TASK.md). |
| **Confirmada en código** | Herramientas para compilar y dirección de la API. | Están en [APP_MOVIL.md](APP_MOVIL.md). |
| **Pendiente de decisión futura** | Funcionamiento sin Internet en la app y módulos por giro. | No forman parte de la entrega de este incremento. |

# Restricciones

- El incremento debe funcionar como app instalada en un teléfono o emulador con Android 7.0 o posterior.
- No se deben inventar respuestas de API ni dar por terminada una pantalla que aún use datos locales simulados.
- Las pruebas deben incluir al menos dos usuarios para comprobar que un negocio no aparece en cuentas ajenas.
- La configuración para desarrollo no debe exponer secretos ni depender de una URL fija de `localhost` cuando se prueba con un celular físico.
- Los cambios y pruebas se registrarán en el repositorio del proyecto; la URL y los commits exactos deben verificarse.
