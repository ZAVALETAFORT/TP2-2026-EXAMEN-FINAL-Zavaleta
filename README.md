# API REST

Base genérica de Node.js, Express y Zod. Persistencia en memoria; un CRUD funcional como punto de partida.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm test
npm run dev
```

Puerto 8080. Para cambiarlo, copiar `.env.example` a `.env`. Los datos se pierden al reiniciar. `requests.http` contiene solicitudes de ejemplo.

## Estructura

`index.js` inicia el servidor. `app.js` configura Express y `container/container.js` conecta DAO, casos de uso, controlador y rutas.

Ruta → middleware de validación → controlador → caso de uso → DAO.

## Adaptar a la consigna

1. Cambiar `/items` en el container y renombrar los archivos de la entidad si corresponde.
2. Definir campos en `models/Item.js` y reglas en `schemas/itemSchema.js`. El esquema de actualización reutiliza el de creación.
3. Ajustar `useCases/` con las reglas de negocio. Los DAO solo guardan y recuperan datos.
4. Configurar en `routes/routes.js` únicamente los endpoints solicitados y sus códigos en el controller.
5. Actualizar `tests/`, `requests.http` y este README.

| Operación | Ruta de ejemplo | HTTP |
| --- | --- | --- |
| Listar | GET /items | 200 |
| Obtener | GET /items/:id | 200 |
| Crear | POST /items | 201 |
| Actualizar campos | PUT /items/:id | 200 |
| Eliminar | DELETE /items/:id | 204 |

Errores: `{ "errorMsg": "..." }`, con su código HTTP. El DAO asigna IDs numéricos; los schemas convierten los parámetros de la URL. Si la consigna pide IDs propios, adaptar el modelo, el schema y `save` (validar duplicados en el caso de uso). Si exige reemplazo completo con PUT, utilizar `createSchema` para esa ruta y reemplazar el registro en el DAO.

Para otro recurso, crear su modelo, schema, controlador, rutas y casos de uso; instanciar otro DAO y montar sus rutas en el container. Para filtros, usar `validateQuery(schema)` y pasar `req.query` al caso de uso. Incorporar servicios por inyección solo si se solicitan.

Para quitar una operación: eliminar su ruta, método del controlador, importación y entrada de `makeUseCases.js`, archivo del caso de uso y método DAO si ya no se utiliza. Quitar las pruebas y solicitudes correspondientes. Si una entidad no se usa, retirar su registro del container y sus archivos.
