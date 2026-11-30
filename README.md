# Modelo 2 - Stock y reposición

Backend REST de práctica TP2. Node.js >=22.9, Express, Zod, ESM y DAO en memoria.

## Ejecutar
```bash
npm ci
npm start
npm test
```
Puerto 8080 configurable en .env (ver .env.example). npm run dev para desarrollo.

## Endpoints
| Método | Ruta | Éxito |
|---|---|---|
| POST | /movimientos | 201 alta / 200 existente |
| GET | /productos | 200 |
| GET | /alertas-stock | 200 |

## Arquitectura
index.js → routes/ → schemas + middlewares/ → controllers/ → useCases/ → models/ + dao/.
factories/useCasesFactory.js instancia e inyecta los DAO y el servicio; container/ monta el router.
Los errores utilizan AppError y errorHandler con { "errorMsg": "..." }. Los datos se pierden al reiniciar.
Los servicios simulan notificaciones por consola. Las escrituras se serializan en la factory para impedir carreras entre solicitudes concurrentes.

## Decisiones y reglas
- SKU mayúsculo de seis caracteres. Nombre obligatorio solo al alta; se conserva el nombre existente.
- Stock crítico solo genera alerta en egresos con resultado inferior a 5; otros movimientos devuelven alertaReposicion null. Cada alerta queda en el historial, aun después de reponer.
- Se rechazan movimientos con stock negativo o fuera del rango entero seguro.

## Pruebas
npm test ejecuta pruebas HTTP con Express y Zod, incluyendo casos válidos, inválidos y límites.
tests/requests.http contiene solicitudes manuales. No se necesita SMTP, base de datos ni credenciales.
