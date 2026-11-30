# TP2 — Turnos médicos

Reserva, consulta y cancelación de turnos por paciente, especialidad y fecha. Simulacro de examen final de Taller de Programación 2 (ORT). Backend REST con JavaScript ESM, Express, Zod y persistencia en memoria RAM. Sin base de datos, autenticación ni servicios de correo reales.

## 1. Requisitos y puesta en marcha

Node.js 22.9 o superior (`node -v`), npm y Git. No se necesitan credenciales ni servicios externos.

```bash
git clone --branch simulacro/01-turnos-medicos https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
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

`Turno.js`: crea el UUID y el estado CONFIRMADO.

- Máximo 3 turnos confirmados por especialidad y fecha; el cuarto devuelve 409.
- Un DNI no puede repetir un turno activo para la misma fecha y especialidad (409).
- Especialidades CLINICA, CARDIOLOGIA y PEDIATRIA. La fecha debe ser ISO YYYY-MM-DD.
- El comprobante se notifica por consola. No se pide un email real.
- Cancelar elimina el registro. Un ID inexistente devuelve 404.

## 3. Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/turnos` | 201 | Confirma un turno. DNI, paciente, especialidad y fecha en JSON. |
| GET | `/turnos` | 200 | Lista; acepta especialidad y fecha como filtros opcionales. |
| DELETE | `/turnos/:id` | 204 | Cancela el turno y libera el cupo. |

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
| `useCases/create.js` | Controla duplicidad y cupo, guarda y notifica. |
| `useCases/getAll.js` | Combina los filtros de especialidad y fecha. |
| `useCases/remove.js` | Elimina el turno y devuelve 404 si no existe. |

Validaciones de entrada: `turnoSchema.js`: DNI de 8 dígitos, nombre de 3 caracteres, especialidad, fecha ISO, filtros e ID.

Ejemplo de recorrido: POST → validate(createSchema) → Controller.create → create.js → MemoryDao.save → consoleNotifier.notify → 201.

## 5. Cómo probar

### Prueba manual

Con el servidor iniciado, abrir `tests/requests.http` en VS Code (extensión REST Client) y ejecutar los bloques con **Send Request**, en orden. También se pueden copiar las solicitudes a Postman. Cambiar `@baseUrl` si se modifica PORT.

Ejecutar el POST de alta, después el POST duplicado, el GET y los DELETE. El ID se obtiene de la respuesta `alta` con REST Client; en otros clientes copiarlo manualmente.

Primer pedido equivalente por terminal:

```bash
curl -i -X POST http://localhost:8080/turnos \
  -H 'Content-Type: application/json' \
  -d '{"dni":"38456123","paciente":"Laura Gómez","especialidad":"CARDIOLOGIA","fecha":"2026-08-10"}'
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
