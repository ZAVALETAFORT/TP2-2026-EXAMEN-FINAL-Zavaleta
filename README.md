# TP2 — Control de acceso de molinetes

Valida tarjetas de transporte, calcula tarifas dinámicas y conserva el historial de viajes. Simulacro de examen final de Taller de Programación 2.

## Requisitos e instalación

Node.js 22.9 o superior, npm y Git. No requiere base de datos ni credenciales.

```bash
git clone --branch simulacro/09-molinetes-transporte https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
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
| POST | `/tarjetas` | 201 | Registra tarjeta |
| POST | `/validaciones` | 200 | Valida viaje |
| GET | `/tarjetas/:numeroTarjeta/historial` | 200 | Tarjeta e historial |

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
| useCases/create.js | Registra tarjeta sin sobrescribir una existente. |
| useCases/validar.js | Controla estado, clonación y saldo; actualiza tarjeta y registra viaje. |
| useCases/getHistorial.js | Devuelve tarjeta y viajes ordenados por fecha descendente. |

## Reglas y decisiones

- Alta usa numeroTarjeta y saldoInicial no negativo. Duplicado devuelve 409.
- Horas pico UTC: [07:00, 10:00) y [17:00, 20:00); tarifa 1000, resto 800. Saldo mínimo permitido -1200, rechazo 402.
- Estación distinta en menos de cinco minutos bloquea y notifica sin descontar ni registrar viaje. Se rechazan timestamps anteriores al último viaje para no alterar el orden temporal.
- El historial se ordena del más reciente al más antiguo.
- Las escrituras se serializan en el container para evitar carreras en un único proceso; no hay transacciones entre DAOs distintos.

## Cómo probar

Abrir tests/requests.http en VS Code con REST Client y ejecutar los bloques en orden. También pueden copiarse a Postman. Cambiar @baseUrl si se modifica PORT.

| Paso | Resultado esperado | Solicitud |
|---|---|---|
| 1 | Alta (201) | `POST /tarjetas` |
| 2 | Hora pico (200) | `POST /validaciones` |
| 3 | Fuera de pico (200), saldo -1000 | `POST /validaciones` |
| 4 | Saldo insuficiente (402) | `POST /validaciones` |
| 5 | Viaje imposible (403) | `POST /validaciones` |
| 6 | Historial y bloqueo (200) | `GET /tarjetas/123456789012/historial` |

Ejecutar `npm test` desde la raíz. Las pruebas usan un servidor Express aislado, sin necesidad de iniciar npm start. Modificar los datos al comienzo de tests/api.test.js y las comprobaciones explícitas del flujo.

## Adaptación

Cambiar los modelos, schemas y casos de uso según la consigna; ajustar rutas, controlador y container. Actualizar los ejemplos y tests. Quitar código no utilizado. No versionar .env ni node_modules.
