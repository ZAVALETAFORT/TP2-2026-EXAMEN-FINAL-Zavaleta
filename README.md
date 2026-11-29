# API REST - TP2

Base de Node.js, Express y Zod con CRUD en memoria. Las alertas y notificaciones son un módulo de ejemplo independiente del CRUD.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm start
npm test
```

Puerto 8080 (configurable en `.env`; ver `.env.example`). `npm run dev` reinicia al guardar. Solicitudes manuales: `tests/requests.http`.

## Capas y responsabilidades

| Carpeta | Función |
| --- | --- |
| config/ | Configuración del servidor |
| container/ | Ensamblado e inyección de dependencias |
| routes/ | Endpoints y validación de entradas |
| controllers/ | HTTP y estados de respuesta |
| useCases/ | Operaciones y reglas de negocio |
| models/ | Entidades y reglas propias del modelo |
| schemas/ | Restricciones de body, params y query |
| dao/ | Persistencia en RAM, una instancia por recurso |
| middlewares/, errors/ | Validación y errores JSON |
| events/, alerts/, notifications/ | Eventos y notificaciones opcionales |
| tests/ | Pruebas cortas y solicitudes HTTP |

Flujo: ruta → middleware → controlador → caso de uso → DAO. Los casos de uso reciben sus dependencias; no importan Express ni DAO concretos. El container conecta todo. Los eventos desacoplan las notificaciones del CRUD.

## Endpoints de práctica

| Método | Ruta | Estado |
| --- | --- | --- |
| GET | /items | 200 |
| GET | /items/:id | 200 |
| POST | /items | 201 |
| PUT | /items/:id | 200 |
| DELETE | /items/:id | 204 |
| GET | /alerts | 200 |

Entrada mínima: `{"name":"Ejemplo"}`. `value` y `limit` son opcionales. GET admite `?name=ejemplo&sort=name` o `sort=-name`. PUT admite cambios parciales. El DAO genera el ID, conserva IDs explícitos y reemplaza un registro existente al guardar su ID. Los datos se pierden al reiniciar. Los errores usan `{"errorMsg":"..."}` y el estado correspondiente.

Las alertas se almacenan en otro DAO por ID. Si el valor supera el límite se genera una alerta y se notifica por consola; al normalizarlo o eliminar el recurso se retira. El listener se ejecuta al emitir eventos, pero el envío no bloquea la respuesta HTTP. Un error al notificar no invalida el registro. Si la consigna exige persistencia de alertas confirmada antes de responder, sincronizarlas explícitamente dentro del caso de uso.

## Adaptar al enunciado

1. Renombrar el recurso, sus rutas y atributos. Ajustar los schemas y los casos de uso. Para más entidades, crear otro modelo, schema si recibe entradas, casos de uso y rutas; instanciar otro DAO en el container.
2. Validación: reutilizar `validate`, `validateParams` y `validateQuery`. Ejemplos de Zod: `z.string().regex(/^[a-zA-Z0-9]{8}$/)`, `z.enum(["A","B"])`, `z.number().positive()`, `z.boolean()`, `z.iso.datetime()`. No repetir reglas de entrada en los controladores.
3. IDs externos o POST que crea/actualiza: conservar el ID en el modelo y schema, consultar con `getById` y guardar con `save`. Decidir en el caso de uso si corresponde actualizar o rechazar duplicados (409). Para relaciones, inyectar ambos DAO y verificar que exista la entidad relacionada.
4. Filtros, orden, totales o promedios: operar sobre los registros del DAO en el caso de uso. Si piden una API externa, usar `fetch` desde un gateway inyectado; si piden CSV, generar la salida en un caso de uso y configurar la respuesta en el controlador. Agregar estos componentes solo si corresponden.
5. Notificaciones: registrar el evento necesario en `events/eventNames.js`, emitirlo desde el caso de uso y escuchar en `alerts/`. Adaptar el canal en `notifications/` respetando `notify({ subject, body })`. Para correo real, implementar el envío únicamente si se solicita.

## Quitar componentes

- Sin alertas: retirar su registro e imports del container, DAO de alertas, ruta, controlador, `models/Alert.js`, `alerts/` y prueba correspondiente. Quitar `value` o `limit` si no corresponden.
- Sin ningún evento ni notificación: quitar `events/` y `notifications/`, retirar el parámetro events, sus imports y las líneas emit de create/update/remove, y dejar de pasarlo en el container.
- Sin una operación CRUD: borrar ruta, método del controlador, referencia en el container, archivo del caso de uso y método DAO si queda sin uso. Ajustar pruebas y solicitudes.
- Sin filtros: quitar querySchema, validateQuery de esa ruta, y la lógica de filtros de getAll y su paso desde el controlador.

## Entrega

Probar instalación, arranque, endpoints y casos inválidos. Actualizar README y pruebas. No dejar clases, operaciones, imports ni código comentado que no se utilicen. No subir `.env`, secretos ni `node_modules/`. Revisar `git status` y `git ls-files`. Entregar la URL pública.
