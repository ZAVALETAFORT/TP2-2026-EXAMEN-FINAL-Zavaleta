# TP2 — Despacho logístico

Asigna pedidos automáticamente según zona, capacidad y carga activa. Simulacro de examen final de Taller de Programación 2.

## Requisitos e instalación

Node.js 22.9 o superior, npm y Git. No requiere base de datos ni credenciales.

```bash
git clone --branch simulacro/07-despacho-logistico https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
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
| POST | `/pedidos` | 201 | Asigna pedido |
| PATCH | `/pedidos/:trackingCode/entregar` | 200 | Entrega pedido |
| GET | `/repartidores` | 200 | Lista por zona y disponibilidad |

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
| useCases/despachar.js | Selecciona el repartidor menos cargado, registra el pedido y actualiza disponibilidad. |
| useCases/entregar.js | Marca entregado y libera capacidad una única vez. |
| useCases/getAll.js | Combina filtros opcionales, incluido false booleano. |

## Reglas y decisiones

- Se precargan cuatro repartidores ficticios. Si hay empate se conserva el orden de precarga.
- El máximo de 3 pedidos activos deshabilita al repartidor; una entrega lo vuelve disponible. Los pesos se comparan por pedido, como indica la consigna.
- El email se usa en la notificación, no para autenticar.
- Las escrituras se serializan en el container para evitar carreras en un único proceso; no hay transacciones entre DAOs distintos.

## Cómo probar

Abrir tests/requests.http en VS Code con REST Client y ejecutar los bloques en orden. También pueden copiarse a Postman. Cambiar @baseUrl si se modifica PORT.

| Paso | Resultado esperado | Solicitud |
|---|---|---|
| 1 | Asignar (201) | `POST /pedidos` |
| 2 | Tracking duplicado (409) | `POST /pedidos` |
| 3 | Segundo pedido (201) | `POST /pedidos` |
| 4 | Tercer pedido (201) | `POST /pedidos` |
| 5 | Sin repartidor disponible (409) | `POST /pedidos` |
| 6 | Ocupados (200) | `GET /repartidores?zona=CABA&disponible=false` |
| 7 | Entregar (200) | `PATCH /pedidos/TRK0000001/entregar` |
| 8 | Disponibles (200) | `GET /repartidores?zona=CABA&disponible=true` |

Ejecutar `npm test` desde la raíz. Las pruebas usan un servidor Express aislado, sin necesidad de iniciar npm start. Modificar los datos al comienzo de tests/api.test.js y las comprobaciones explícitas del flujo.

## Adaptación

Cambiar los modelos, schemas y casos de uso según la consigna; ajustar rutas, controlador y container. Actualizar los ejemplos y tests. Quitar código no utilizado. No versionar .env ni node_modules.
