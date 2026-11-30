# TP2 — Billetera virtual y detección de fraude

Crea cuentas por alias, transfiere fondos y mantiene un registro de operaciones sospechosas. Simulacro de examen final de Taller de Programación 2 (ORT). Backend REST con JavaScript ESM, Express, Zod y persistencia en memoria RAM. Sin base de datos, autenticación ni servicios de correo reales.

## 1. Requisitos y puesta en marcha

Node.js 22.9 o superior (`node -v`), npm y Git. No se necesitan credenciales ni servicios externos.

```bash
git clone --branch simulacro/04-billetera-virtual https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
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

`Cuenta.js`: alias, titular y saldo. `Transferencia.js`: UUID y estado según monto.

- Alias único (409). Las cuentas deben existir (404), ser distintas y contar con fondos suficientes (400).
- El débito y el crédito se aplican conjuntamente mediante MemoryDao.replaceMany; una copia se prepara antes de reemplazar el array.
- Monto superior a 500000: SOSPECHOSA, se realiza igualmente y se audita/notifica. Monto igual o inferior: CONFIRMADA.
- La auditoría es un DAO independiente; no existe transacción entre ambos DAO. Number conserva las limitaciones de precisión de JavaScript.

## 3. Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/cuentas` | 201 | Alta de cuenta con alias, titular y saldoInicial. |
| POST | `/transferencias` | 201 | Transfiere monto desde aliasOrigen a aliasDestino. |
| GET | `/cuentas/:alias` | 200 | Consulta saldo de la cuenta. |
| GET | `/auditoria/sospechosas` | 200 | Lista las transferencias sospechosas. |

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
| `useCases/create.js` | Alta de cuenta; impide alias duplicados. |
| `useCases/transferir.js` | Valida cuentas distintas, saldo, actualiza ambos saldos y registra fraude. |
| `useCases/getById.js` | Busca por alias; 404 si no existe. |
| `useCases/getAll.js` | Lista auditoría de sospechosas. |

Validaciones de entrada: `cuentaSchema.js`: alias de 6 a 20 caracteres, titular y saldo no negativo. `transferenciaSchema.js`: alias de origen/destino y monto positivo.

Ejemplo de recorrido: POST /transferencias → validate → Controller.transferir → transferir.js → cuentas.replaceMany → auditoria.save y notify si sospechosa → 201.

## 5. Cómo probar

### Prueba manual

Con el servidor iniciado, abrir `tests/requests.http` en VS Code (extensión REST Client) y ejecutar los bloques con **Send Request**, en orden. También se pueden copiar las solicitudes a Postman. Cambiar `@baseUrl` si se modifica PORT.

Crear ambas cuentas y transferir 650000. Consultar ambos saldos: 350000 y 650000. La auditoría debe mostrar una operación sospechosa y la consola una notificación.

Primer pedido equivalente por terminal:

```bash
curl -i -X POST http://localhost:8080/cuentas \
  -H 'Content-Type: application/json' \
  -d '{"alias":"juan.perez.mp","titular":"Juan","saldoInicial":1000000}'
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
