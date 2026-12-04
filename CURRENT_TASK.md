
# Historia de usuario

Como dueño de un negocio, quiero crear mi cuenta, registrar mi comercio y controlar su inventario, sus compras y sus ventas desde el celular para usar POSNEX sin depender de una computadora.

# Lo que sí se implementará

- Crear la app Android con las pantallas de registro, inicio de sesión y alta de negocio.
- Validar datos obligatorios, correo y mensajes de error antes y después de llamar a la API.
- Conectar los formularios con los endpoints reales de autenticación y negocios.
- Proteger las pantallas que requieren sesión y mostrar una respuesta correcta ante `401` o `403`.
- Consultar el negocio desde el servidor después de cerrar y abrir la aplicación.
- Dar de alta, consultar, editar y eliminar productos y categorías, y buscarlos por nombre, SKU o código de barras con la cámara.
- Registrar entradas y salidas de existencias y consultar su historial.
- Registrar, consultar, corregir y cancelar compras a proveedores.
- Registrar y consultar ventas en negocios de comercio.
- Generar un APK de prueba.
- Probar que una segunda cuenta no pueda consultar el negocio de la primera.
- Guardar evidencia de pruebas, cambios y errores corregidos.

# Lo que queda fuera

No desarrollaremos en este incremento:

- Comandas y mesas de restaurante, que siguen en la web.
- Descuentos, clientes y pagos combinados en una venta.
- Caja.
- Tickets.
- Cobro real con tarjeta o transferencia. La app solo registra la forma de pago.
- Entregas.
- Integración con Uber Direct, elegida como API de terceros pero todavía sin implementar.
- Personalización avanzada por giro.
- Sincronización sin Internet.
- Publicación en Google Play.

Estas funciones pueden retomarse cuando el flujo básico sea estable.

# Criterios de aceptación verificables

| ID | Criterio | Cómo se comprueba |
|---|---|---|
| **CA01** | No aparece desplazamiento horizontal en registro, acceso y alta de negocio. | Abrir cada pantalla a 360, 390 y 430 px. |
| **CA02** | Los campos vacíos y correos incorrectos muestran una indicación clara. | Enviar formularios con datos inválidos. |
| **CA03** | El registro y el inicio de sesión se comunican con la API real. | Revisar solicitudes y respuestas de red. |
| **CA04** | Una ruta privada no se abre sin sesión válida. | Abrir la app sin iniciar sesión y simular una sesión vencida. |
| **CA05** | El alta envía los campos esperados por el backend y confirma el resultado. | Registrar negocio válido y uno con datos incorrectos. |
| **CA06** | El negocio creado se mantiene después de cerrar y volver a abrir la vista. | Cerrar la app, entrar con la misma cuenta y consultar nuevamente. |
| **CA07** | Una segunda cuenta no puede consultar o modificar el negocio ajeno. | Repetir la consulta con otro usuario y observar el rechazo. |
| **CA08** | Si la API está caída, la pantalla informa el error y no muestra un guardado falso. | Detener temporalmente la API y enviar el formulario. |
| **CA09** | Las pantallas se pueden usar con el dedo y el texto es legible. | Probar controles y formularios en un teléfono real o emulador. |
| **CA10** | El resultado queda documentado con capturas y cambios versionados. | Revisar las pruebas y el historial Git del incremento. |
| **CA11** | El inventario se puede crear, consultar, editar y eliminar. | Hacer el ciclo completo con un producto y una categoría. |
| **CA12** | Una compra sube las existencias y actualiza el costo; cancelarla las resta. | Comparar las existencias antes y después de cada paso. |
| **CA13** | No se puede cancelar una compra si ya se usaron sus existencias. | Vender parte de lo comprado e intentar cancelar. |
| **CA14** | Una venta descuenta existencias y no permite vender más de lo disponible. | Escribir una cantidad mayor que la disponible. |
| **CA15** | Reintentar tras perder la conexión no duplica compras ni ventas. | Perder la respuesta del servidor y volver a enviar. |
| **CA16** | Cada capa respeta MVVM. | Ejecutar `npm run check:mvvm`. |

### Prueba principal

Un usuario nuevo registra su cuenta y su negocio, cierra la app, vuelve a iniciar sesión y ve el mismo comercio.

Después se intenta abrir ese registro con otra cuenta; el servidor debe impedirlo.

# Integración con la API

La app usa `https://back-end-posnex-production.up.railway.app/api/v1`.

| Acción | Ruta | Campos que se envían |
|---|---|---|
| Crear cuenta | `POST /auth/register` | `email`, `password` |
| Iniciar sesión | `POST /auth/login?useCookies=false` | `email`, `password` |
| Ver negocios | `GET /businesses` | Ninguno |
| Registrar negocio | `POST /businesses` | `name`, `type`, `primaryColor`, `secondaryColor` |
| Productos | `GET`, `POST` en `/businesses/{id}/products`; `GET`, `PUT`, `DELETE` en `/products/{productId}` | Categoría, nombre, marca, SKU, código, costo, precio, mínimo y existencia inicial al crear |
| Categorías | `GET`, `POST` en `/businesses/{id}/categories`; `PUT`, `DELETE` en `/categories/{categoryId}` | `name`, `description` |
| Existencias | `GET`, `POST` en `/businesses/{id}/products/{productId}/stock-movements` | `type`, `quantity`, `note`, `clientRequestId` |
| Compras | `GET`, `POST` en `/businesses/{id}/purchases`; `GET`, `PUT` en `/purchases/{purchaseId}`; `POST` en `/purchases/{purchaseId}/cancel` | `supplierName`, `note`, `items`, `clientRequestId` |
| Ventas | `GET`, `POST` en `/businesses/{id}/sales` | `items`, `payments`, `discount`, `clientRequestId` |

Las rutas que empiezan con `/products/`, `/categories/` y `/purchases/` van después de `/businesses/{id}`.

El inicio de sesión devuelve un token. Todas las rutas de negocios lo reciben en el encabezado `Authorization: Bearer`.

La conexión a PostgreSQL se configura en el servidor con la variable `ConnectionStrings__Posnex`. Su valor no se guarda en el repositorio.

# Asuntos por resolver

- Publicar el módulo de compras de la API y aplicar su migración `AddPurchases`. Hasta entonces la pestaña Compras muestra un error en la API publicada.
- Probar el registro, el inicio de sesión, el inventario, las compras y las ventas con una cuenta real en la API publicada.
- Repetir las pruebas en un teléfono físico.
- Comprobar CA01 en 360, 390 y 430 px.
- Implementar Uber Direct en un incremento posterior.

Inventario, compras y ventas (CA11 a CA15) se probaron en emuladores con una API y una base de datos locales de prueba. Las capturas están en la carpeta `evidencia`. Una función sin comprobar se mantiene como pendiente.
