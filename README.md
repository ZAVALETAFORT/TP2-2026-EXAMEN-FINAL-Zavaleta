# API REST

Base genérica de TP2 con Node.js, Express y Zod. CRUD en memoria, sin base de datos ni autenticación.

## Ejecutar

Node.js 22.9 o superior.

```bash
npm ci
npm start
```

Servidor: http://localhost:8080. Para cambiar el puerto, copiar `.env.example` a `.env`. Usar `npm run dev` para reiniciar al guardar y `npm test` para ejecutar las pruebas.

## Estructura

| Archivo/carpeta | Responsabilidad |
| --- | --- |
| `index.js`, `app.js` | Arranque y configuración de Express |
| `config/` | Configuración |
| `container/` | Instancia el DAO, inyecta dependencias y registra rutas |
| `routes/` | Endpoints y validaciones |
| `controllers/` | Solicitudes, respuestas y códigos HTTP |
| `useCases/` | Una operación por archivo; reglas de negocio |
| `models/` | Datos del recurso |
| `schemas/` | Tipos y restricciones de entrada |
| `dao/` | Persistencia en RAM |
| `middlewares/`, `errors/` | Validación genérica y manejo de errores |
| `tests/`, `requests.http` | Pruebas y ejemplos HTTP |

Flujo: ruta → validación → controlador → caso de uso → DAO. El caso de uso recibe el DAO por parámetro: no importa Express ni la implementación concreta de persistencia.

## CRUD de ejemplo

`Item` es un nombre provisional. Datos: `{"name":"Ejemplo","value":10}`. El ID numérico lo asigna el DAO.

| Método | Ruta | HTTP |
| --- | --- | --- |
| GET | /items | 200 |
| GET | /items/:id | 200 |
| POST | /items | 201 |
| PUT | /items/:id | 200 |
| DELETE | /items/:id | 204 |

PUT admite cambios parciales, como en la cursada. Los errores se responden como `{"errorMsg":"..."}` con el estado HTTP correspondiente. Los datos se pierden al reiniciar.

## Adaptar al enunciado

1. Definir entidades y atributos en `models/` y sus restricciones en `schemas/`. El middleware `validate` sirve para body, params y query; modificar el schema, no duplicar el validador.
2. Implementar las reglas en los casos de uso y adaptar el DAO solo si hace falta (IDs propios, filtros u operaciones particulares). Si POST debe crear o actualizar por ID, resolverlo en el caso de uso y ajustar el DAO para conservar el ID recibido.
3. Configurar los endpoints y respuestas exactos en rutas y controlador. Registrar cada recurso y sus dependencias en el container. No agregar factories si no aportan.
4. Si piden alertas, evaluar los umbrales en el modelo o caso de uso. Guardar o quitar alertas activas según la última lectura mediante un DAO si la consigna requiere almacenarlas; exponer el GET solicitado. No agregar correo, eventos ni otros servicios salvo que se pidan.
5. Eliminar las operaciones no solicitadas: ruta, método del controlador, entrada e import del container, caso de uso y método DAO si queda sin uso. Actualizar los tests, ejemplos HTTP y README.

## Antes de entregar

- Probar desde un clon limpio: `npm ci`, `npm start`, `npm test` y las solicitudes de `requests.http`.
- Verificar entradas válidas e inválidas, estados HTTP, respuestas JSON y reglas de negocio.
- Entregar únicamente lo pedido. Eliminar archivos sobrantes y código desactivado/comentado.
- No versionar `.env`, secretos ni `node_modules/`. Conservar `package.json`, `package-lock.json` y `.gitignore`.
- Revisar `git status` y `git ls-files`. Confirmar que la URL del repositorio entregado sea pública y accesible.
