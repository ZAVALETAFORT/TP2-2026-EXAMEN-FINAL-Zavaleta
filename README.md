# API REST - TP2

Template de Node.js, Express y Zod. CRUD en memoria con módulos opcionales de alertas y notificaciones.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm start
npm test
```

Puerto 8080, configurable en `.env` (ver `.env.example`). `npm run dev` reinicia al guardar. Solicitudes manuales: `tests/requests.http`.

## Arquitectura

| Carpeta | Responsabilidad |
| --- | --- |
| config/ | Configuración |
| container/ | Ensamblado e inyección |
| routes/ | Endpoints y validación de entradas |
| controllers/ | HTTP y estados de respuesta |
| useCases/ | Operaciones y reglas del negocio |
| models/ | Entidades y reglas propias del modelo |
| schemas/ | Restricciones de body, params y query |
| dao/ | Persistencia en RAM, una instancia por recurso |
| middlewares/, errors/ | Validación y errores JSON |
| alerts/, events/, notifications/ | Alertas y notificaciones opcionales |
| tests/ | Pruebas unitarias y solicitudes HTTP |

Flujo: ruta → validación → controlador → caso de uso → DAO. Los casos de uso reciben sus dependencias; no importan Express ni DAO concretos. El container conecta las capas.

## Endpoints de práctica

| Método | Ruta | Estado |
| --- | --- | --- |
| GET | /items | 200 |
| GET | /items/:id | 200 |
| POST | /items | 201 |
| PUT | /items/:id | 200 |
| DELETE | /items/:id | 204 |
| GET | /alerts | 200 |

Entrada mínima: `{"name":"Ejemplo"}`. `value` y `limit` son números opcionales. GET admite `?name=ejemplo&sort=name` o `sort=-name`. PUT admite cambios parciales. El schema HTTP acepta IDs decimales enteros positivos seguros; el modelo y DAO también admiten IDs explícitos al adaptar el schema. `save` reemplaza el registro existente con el mismo ID. Los datos se pierden al reiniciar. Los errores devuelven `{"errorMsg":"..."}` y su estado correspondiente.

## Alertas y notificaciones

El container inyecta una acción opcional (`onChange`) en create, update y remove. La acción consulta el estado actual y guarda o elimina la alerta en otro DAO antes de finalizar la operación. La regla está en `models/Alert.js`: valor mayor que límite. Se emite un evento para notificar por consola; el listener no modifica la persistencia y captura errores de notificación.

Los dos DAO en RAM no forman una transacción. Si se cambia a una base de datos real, revisar la atomicidad de las escrituras relacionadas.

## Adaptar a la consigna

1. Renombrar rutas y entidades, ajustar atributos del modelo y schema. Para otro recurso, instanciar otro DAO e inyectarlo en sus casos de uso.
2. Reutilizar el middleware `validate`. Ejemplos: `z.string().regex(/^[a-zA-Z0-9]{8}$/)`, `z.enum(["A","B"])`, `z.number().positive()`, `z.boolean()`, `z.iso.datetime()`. No duplicar las validaciones.
3. Si POST debe crear o actualizar por ID externo, ajustar el schema y utilizar `getById` y `save`. Resolver duplicados (409) o actualizaciones (200) según la consigna. Adaptar el JSON de respuesta si exige incluir una alerta.
4. Para relaciones, inyectar ambos DAO y verificar que exista el recurso relacionado. Para consultas, usar filter, sort, reduce o slice según corresponda.
5. Para notificaciones, adaptar el listener y el canal manteniendo el contrato `notify({ subject, body })`. Para correo o API externa, implementar e inyectar únicamente si se pide.

## Quitar componentes sobrantes

- Sin alertas: quitar su registro, imports y argumentos onChange del container; eliminar alerts/, events/, notifications/, models/Alert.js, su ruta, controlador y prueba. Los cinco casos de uso funcionan sin el módulo. Retirar onChange de sus firmas y llamadas si no se utiliza.
- Con alertas pero sin notificaciones: quitar events/, notifications/, registerAlertListeners.js y las conexiones del container; llamar syncAlert sin onAlert y retirar ese parámetro si no se usa.
- Sin filtros: quitar querySchema, validateQuery de la ruta y el paso de filtros al caso de uso.
- Sin alguna operación CRUD: quitar ruta, método del controlador, referencia del container, caso de uso y método DAO si queda sin uso.

Actualizar las pruebas, solicitudes y README de acuerdo con lo que se entregue.

## Entrega

Verificar instalación, arranque, endpoints, entradas inválidas y reglas de negocio. Ejecutar `npm test` y las solicitudes HTTP. Eliminar archivos, imports y código no utilizado; no dejar código comentado. Revisar `git status` y `git ls-files`: no subir `.env`, secretos ni `node_modules/`. Entregar la URL pública solicitada.
