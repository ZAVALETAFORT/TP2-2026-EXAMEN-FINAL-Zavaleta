# TP2 — Control de stock y reposición

Registra ingresos y egresos por SKU, consulta productos y conserva el historial de reposición. Simulacro de examen final de Taller de Programación 2 (ORT). Backend REST con JavaScript ESM, Express, Zod y persistencia en memoria RAM. Sin base de datos, autenticación ni servicios de correo reales.

## 1. Requisitos y puesta en marcha

Node.js 22.9 o superior (`node -v`), npm y Git. No se necesitan credenciales ni servicios externos.

```bash
git clone --branch simulacro/02-control-stock https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
cd TP2-2026-EXAMEN-FINAL-Zavaleta
npm ci
cp .env.example .env
npm start
```

El servidor debe mostrar `Servidor iniciado en http://localhost:8080`. El archivo `.env` es opcional y no se versiona; en PowerShell usar `Copy-Item .env.example .env`. Los datos comienzan vacíos y se pierden al reiniciar el proceso.

| Variable | Valor predeterminado | Descripción |
|---|---|---|
| PORT | 8080 | Puerto HTTP; se configura en config/config.js |

| Comando | Función |
|---|---|
| npm start | Inicia el servidor |
| npm run dev | Reinicia automáticamente al modificar archivos |
| npm test | Ejecuta las pruebas HTTP en un servidor aislado |

## 2. Dominio y reglas

`Producto.js`: SKU, nombre y stockActual. `Alerta.js`: registro de un egreso crítico.

- Un SKU nuevo solo se crea con INGRESO y nombre. EGRESO sobre SKU inexistente devuelve 404.
- No se permite stock negativo (400). Se conserva el nombre existente.
- Un EGRESO que deja stock inferior a 5 genera una alerta histórica y notifica por consola; con 5 no hay alerta.
- Los ingresos no generan alertas de reposición. El historial no se elimina al reponer.

## 3. Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/movimientos` | 201 / 200 | Alta por ingreso o modificación de stock. |
| GET | `/productos` | 200 | Listado de productos. |
| GET | `/alertas-stock` | 200 | Historial de reposición. |

Los POST y PATCH (si corresponde) reciben JSON con `Content-Type: application/json`. Las respuestas contienen JSON, excepto DELETE 204 cuando corresponde. Los errores de validación y de negocio usan el formato `{"errorMsg":"Descripción del error"}`. Los estados 400, 404, 409 y 500 indican respectivamente solicitud inválida, recurso/ruta inexistente, conflicto y error interno (según operación).

## 4. Arquitectura y archivos

```text
index.js                    Inicio de Express, JSON, rutas, 404 y errorHandler
config/config.js             Puerto y configuración
container/container.js       Ensamblado e inyección de DAO, casos de uso y notificador
routes/routes.js             Endpoints; valida antes de llamar al Controller
controllers/Controller.js    Extrae datos de req y devuelve status/JSON en res
schemas/                     Esquemas Zod propios de esta consigna
models/                      Entidades y reglas de cada modelo
useCases/                    Operaciones y reglas de negocio
dao/MemoryDao.js              Guarda y recupera datos en arrays de RAM
notifications/consoleNotifier.js  Notificador por consola (contrato notify)
errors/AppError.js            Mensaje y código HTTP controlados
middlewares/validate.js      Valida y conserva los datos procesados por Zod
middlewares/errorHandler.js  Centraliza errores en JSON
tests/api.test.js             Pruebas automáticas, configuración superior
tests/requests.http            Ejemplos HTTP manuales
```

```mermaid
flowchart LR
    R[routes] --> V[validate / schemas]
    V --> C[Controller]
    C --> U[useCases]
    U --> M[models]
    U --> D[MemoryDao]
    U --> N[consoleNotifier]
    I[container] -. inyecta .-> C
    I -. inyecta .-> U
```

El container instancia las dependencias una sola vez por aplicación y las pasa a los casos de uso. El controlador no instancia DAOs ni contiene reglas de negocio. Se serializan las escrituras para evitar que solicitudes concurrentes validen el mismo estado en RAM. No hay factories ni capas adicionales.

### Casos de uso

| Archivo | Responsabilidad |
|---|---|
| `useCases/registrarMovimiento.js` | Crea o actualiza stock; controla egresos y registra/notifica alertas. |
| `useCases/getAll.js` | Lista cualquier DAO inyectado. |

Validaciones de entrada: `movimientoSchema.js`: SKU alfanumérico de 6 caracteres en mayúsculas, tipo, cantidad entera positiva y nombre opcional.

Ejemplo de recorrido: POST → validate(createSchema) → Controller.create → registrarMovimiento.js → productos.save → alertas.save si corresponde → consoleNotifier.notify → 201 o 200.

## 5. Cómo probar

### Prueba manual

Con el servidor iniciado, abrir `tests/requests.http` en VS Code (extensión REST Client) y ejecutar los bloques con **Send Request**, en orden. También se pueden copiar las solicitudes a Postman. Cambiar `@baseUrl` si se modifica PORT.

Ejecutar el ingreso de 10, el egreso inválido y el egreso de 7. Consultar productos (stock 3) y alertas (un registro). Verificar la notificación en la terminal.

Primer pedido equivalente por terminal:

```bash
curl -i -X POST http://localhost:8080/movimientos \
  -H 'Content-Type: application/json' \
  -d '{"sku":"PRD99A","nombre":"Teclado Mecánico","tipo":"INGRESO","cantidad":10}'
```

Reiniciar el servidor antes de repetir el flujo manual para comenzar con la memoria vacía.

### Pruebas automáticas

Desde la raíz, en otra terminal:

```bash
npm test
```

No hace falta iniciar la API manualmente. El test crea su propio servidor en un puerto libre, ejecuta una secuencia mínima de solicitudes y lo cierra. En la parte superior de `tests/api.test.js` se modifican los datos y el array `steps`: `name`, `method`, `path`, `body` (opcional), `status` y `check` (opcional, para verificar una respuesta). El motor de abajo se reutiliza sin cambios.

## 6. Adaptar y entregar

1. Cambiar modelos y schemas según el enunciado.
2. Ajustar únicamente las reglas de los casos de uso.
3. Conectar dependencias en container y adaptar controller/rutas si hace falta.
4. Actualizar el bloque superior del test, requests.http y este README.
5. Eliminar endpoints, imports y archivos no requeridos. No subir .env ni node_modules.

Limitación: persistencia volátil en un solo proceso; las notificaciones se simulan en consola. No se promete entrega real de emails.
