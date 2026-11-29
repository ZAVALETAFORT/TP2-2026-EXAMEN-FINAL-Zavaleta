# API REST

Template de TP2 con Node.js, Express y Zod. CRUD en RAM, regla de negocio y notificación desacoplada.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm start
```

Servidor: http://localhost:8080. Puerto configurable en `.env` (ver `.env.example`). `npm run dev` reinicia al guardar. `npm test` prueba el CRUD, alertas y notificación. Probar HTTP con `tests/requests.http`.

## Estructura

- `index.js`, `config/`: servidor y configuración.
- `container/`: instancia e inyecta dependencias.
- `routes/`, `controllers/`: endpoints y HTTP.
- `schemas/`: restricciones de cada entrada. `middlewares/validate.js` reutiliza cualquier schema.
- `models/`: entidades y reglas de negocio.
- `useCases/`: operaciones separadas.
- `dao/`: persistencia en RAM.
- `services/`: canal de notificación.
- `middlewares/errorHandler.js`, `errors/`: respuestas de error.

Ruta → validación → controlador → caso de uso → DAO. El caso de uso recibe sus dependencias y no conoce Express ni el canal de notificación.

## Endpoints de práctica

| Método | Ruta | HTTP |
| --- | --- | --- |
| GET | /items | 200 |
| GET | /items/:id | 200 |
| POST | /items | 201 |
| PUT | /items/:id | 200 |
| DELETE | /items/:id | 204 |
| GET | /alerts | 200 |

Entrada: `{"name":"Ejemplo","value":40,"limit":35}`. El modelo evalúa si supera el límite. POST y PUT devuelven el recurso con `alert`; GET /alerts lista solo alertas activas. Al actualizar un registro, se reemplaza su alerta o se elimina si vuelve al rango normal. Al borrar el registro se borra su alerta. Las alertas activas se notifican por consola en cada alta o actualización que supera el límite.

El DAO tiene una instancia por entidad; conserva IDs explícitos y asigna IDs numéricos si no recibe uno. `save` reemplaza el registro si ya existe su ID. Los datos se pierden al reiniciar. PUT acepta cambios parciales. Errores: `{"errorMsg":"..."}` con el estado correspondiente.

## Adaptar a la consigna

1. Cambiar los modelos, schemas y rutas según el enunciado. Ejemplos Zod: `z.string().regex(/^[a-zA-Z0-9]{8}$/)`, `z.enum(["A","B"])`, `z.number()`, `z.iso.datetime()`. El middleware no cambia. Cada entidad necesita schema solo si recibe datos que validar.
2. Adaptar los casos de uso y respuestas HTTP. Para un ID alfanumérico, usar el schema correspondiente y conservar el ID en el modelo; el DAO ya lo admite. Si POST debe actualizar, usar el ID recibido y guardar mediante `save`; decidir 200/201 según corresponda.
3. Para varias entidades, crear modelos y sus casos de uso/rutas necesarios, instanciar otro DAO en el container. Para otras reglas de alerta, cambiar `evaluateAlert` (o la regla del caso de uso). Si solicitan correo, implementar el servicio e inyectarlo en lugar de `consoleNotifier`; definir qué hacer si falla el envío. No enviar correo real si no se pide.
4. Si no solicitan alertas, quitar `Alert.js`, `syncAlert.js`, `consoleNotifier.js`, su ruta/controlador, la instancia y referencias del container y las llamadas/parámetros de create/update/remove. Eliminar la regla y los campos que no correspondan al modelo, schema y respuestas.
5. Quitar operaciones CRUD que sobren: ruta, método del controlador, caso de uso, referencia del container y método DAO si queda sin uso. Actualizar pruebas y solicitudes.

## Entrega

Probar instalación, endpoints, validaciones y reglas de negocio. Actualizar README y tests. Eliminar archivos y código sobrantes, no dejar código comentado. Revisar `git status` y `git ls-files`: no subir `.env`, secretos ni `node_modules/`. Entregar la URL pública solicitada.
