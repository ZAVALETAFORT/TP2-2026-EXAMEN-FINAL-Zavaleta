# TP2 — Cotización y emisión de pólizas

Calcula primas en dólares y pesos, emite certificados simulados y gestiona bajas lógicas. Simulacro de examen final de Taller de Programación 2.

## Requisitos e instalación

Node.js 22.9 o superior, npm y Git. No requiere base de datos ni credenciales.

```bash
git clone --branch simulacro/08-polizas-seguros https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
cd TP2-2026-EXAMEN-FINAL-Zavaleta
npm ci
cp .env.example .env
npm start
```

La API escucha en http://localhost:8080. En Windows puede copiarse .env.example a .env manualmente. PORT permite cambiar el puerto. Los datos en RAM se pierden al reiniciar. La configuración de cotización está en .env.example.

| Comando | Uso |
|---|---|
| npm start | Iniciar API |
| npm run dev | Iniciar con recarga automática |
| npm test | Ejecutar pruebas automatizadas |

## Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/polizas` | 201 | Emite póliza |
| GET | `/polizas` | 200 | Lista y pagina |
| DELETE | `/polizas/:imei` | 200 | Anula póliza vigente |

Los cuerpos usan JSON. Los errores controlados devuelven `{"errorMsg":"mensaje"}` con el código HTTP correspondiente.

## Arquitectura

La solicitud pasa de routes a middlewares/schemas, controllers y useCases; los casos de uso reciben sus dependencias desde container y operan sobre models y DAO.

| Archivo o carpeta | Responsabilidad |
|---|---|
| index.js | Arranque de Express, JSON, rutas y manejo global de errores |
| config/ | Configuración |
| container/container.js | Instancias de DAO e inyección directa de dependencias |
| routes/routes.js | Endpoints y validaciones previas |
| controllers/Controller.js | Entrada y respuesta HTTP |
| schemas/ | Validación con Zod |
| models/ | Entidades y reglas del dominio |
| useCases/ | Operaciones y reglas de negocio |
| dao/MemoryDao.js | Persistencia en memoria; copias con structuredClone |
| notifications/consoleNotifier.js | Notificaciones simuladas por consola |
| gateways/fakeCotizacion.js | Consulta externa simulada, inyectada desde container |
| errors/ y middlewares/ | AppError, validación y errores HTTP |
| tests/ | Pruebas automatizadas y solicitudes manuales |

### Casos de uso

| Archivo | Función |
|---|---|
| useCases/create.js | Impide IMEI vigente duplicado, consulta cotización, calcula, persiste y notifica. |
| useCases/getAll.js | Ordena antes de paginar y devuelve total y página. |
| useCases/remove.js | Anula la póliza vigente sin borrar historial y libera el IMEI. |

## Reglas y decisiones

- Cotización simulada asíncrona de 1000 ARS/USD por defecto; configurar COTIZACION_DOLAR. COTIZACION_ERROR=true simula error 502; no se consulta un precio de mercado real.
- Prima básica 3%, premium 5,5%; APPLE recargo 10%. Se redondea la respuesta a dos decimales.
- El listado incluye pólizas anuladas y vigentes. DELETE devuelve la póliza ANULADA; un IMEI se puede volver a emitir después de la baja.
- Las escrituras se serializan en el container para evitar carreras en un único proceso; no hay transacciones entre DAOs distintos.

## Cómo probar

Abrir tests/requests.http en VS Code con REST Client y ejecutar los bloques en orden. También pueden copiarse a Postman. Cambiar @baseUrl si se modifica PORT.

| Paso | Resultado esperado | Solicitud |
|---|---|---|
| 1 | Emisión (201) | `POST /polizas` |
| 2 | Duplicada (409) | `POST /polizas` |
| 3 | Otra póliza (201) | `POST /polizas` |
| 4 | Listar ordenadas (200) | `GET /polizas?page=1&limit=1&sort=-primaMensualArs` |
| 5 | Anular (200) | `DELETE /polizas/123456789012345` |
| 6 | Reemitir (201) | `POST /polizas` |

Para verificar 502, iniciar con COTIZACION_ERROR=true en .env y emitir una póliza nueva. Restablecer false para el flujo normal.

Ejecutar `npm test` desde la raíz. Las pruebas usan un servidor Express aislado, sin necesidad de iniciar npm start. Modificar los datos al comienzo de tests/api.test.js y las comprobaciones explícitas del flujo.

## Adaptación

Cambiar los modelos, schemas y casos de uso según la consigna; ajustar rutas, controlador y container. Actualizar los ejemplos y tests. Quitar código no utilizado. No versionar .env ni node_modules.
