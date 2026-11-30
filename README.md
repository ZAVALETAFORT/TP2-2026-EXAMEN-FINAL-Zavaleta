# TP2 — Subastas y pujas

Publica lotes, valida ofertas, conserva su historial y extiende el cierre ante pujas de último minuto. Simulacro de examen final de Taller de Programación 2.

## Requisitos e instalación

Node.js 22.9 o superior, npm y Git. No requiere base de datos ni credenciales.

```bash
git clone --branch simulacro/10-subastas-online https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
cd TP2-2026-EXAMEN-FINAL-Zavaleta
npm ci
cp .env.example .env
npm start
```

La API escucha en http://localhost:8080. En Windows puede copiarse .env.example a .env manualmente. PORT permite cambiar el puerto. Los datos en RAM se pierden al reiniciar.

| Comando | Uso |
|---|---|
| npm start | Iniciar API |
| npm run dev | Iniciar con recarga automática |
| npm test | Ejecutar pruebas automatizadas |

## Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/lotes` | 201 | Alta de lote |
| POST | `/pujas` | 201 | Registra oferta |
| GET | `/lotes` | 200 | Filtra y ordena lotes |
| GET | `/lotes/:codigoLote/pujas` | 200 | Historial de ofertas |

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
| errors/ y middlewares/ | AppError, validación y errores HTTP |
| tests/ | Pruebas automatizadas y solicitudes manuales |

### Casos de uso

| Archivo | Función |
|---|---|
| useCases/create.js | Crea lote y rechaza código duplicado. |
| useCases/pujar.js | Comprueba vigencia, monto y postor; actualiza lote, guarda historial y avisa al superado. |
| useCases/getAll.js | Filtra por estado y ordena por oferta actual. |
| useCases/getPujas.js | Devuelve historial completo y verifica lote existente. |

## Reglas y decisiones

- Alta de lote exige código de 6 caracteres, título, precio base positivo y cierre futuro; duplicado 409.
- Oferta mínima: 5% sobre el valor actual; no puede volver a ofertar el mejor postor. Una oferta válida dentro de los últimos 2 minutos suma 2 minutos al cierre anterior.
- Se marca FINALIZADA al intentar una puja vencida. El listado refleja el estado persistido, no modifica lotes ni ejecuta tareas en segundo plano.
- Se usa el reloj del servidor; las notificaciones se simulan. No hay registro de compradores porque no se solicita endpoint ni entidad de usuarios.
- Las escrituras se serializan en el container para evitar carreras en un único proceso; no hay transacciones entre DAOs distintos.

## Cómo probar

Abrir tests/requests.http en VS Code con REST Client y ejecutar los bloques en orden. También pueden copiarse a Postman. Cambiar @baseUrl si se modifica PORT.

| Paso | Resultado esperado | Solicitud |
|---|---|---|
| 1 | Alta con cierre en un minuto (201) | `POST /lotes` |
| 2 | Oferta insuficiente (400) | `POST /pujas` |
| 3 | Oferta válida y extensión (201) | `POST /pujas` |
| 4 | Auto-puja (400) | `POST /pujas` |
| 5 | Superar y notificar (201) | `POST /pujas` |
| 6 | Lotes activos (200) | `GET /lotes?estado=ACTIVA&sort=-ofertaActual` |
| 7 | Historial (200) | `GET /lotes/ART001/pujas` |

Para clientes distintos de REST Client, reemplazar la variable de fecha por un timestamp ISO futuro (un minuto desde ahora para probar la extensión).

Ejecutar `npm test` desde la raíz. Las pruebas usan un servidor Express aislado, sin necesidad de iniciar npm start. Modificar los datos al comienzo de tests/api.test.js y las comprobaciones explícitas del flujo.

## Adaptación

Cambiar los modelos, schemas y casos de uso según la consigna; ajustar rutas, controlador y container. Actualizar los ejemplos y tests. Quitar código no utilizado. No versionar .env ni node_modules.
