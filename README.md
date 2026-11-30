# Modelo 3 - Monitoreo de flota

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
| POST | /telemetria | 200 |
| GET | /vehiculos | 200 |
| GET | /vehiculos/:patente/incidentes | 200 |

## Arquitectura
index.js → routes/ → schemas + middlewares/ → controllers/ → useCases/ → models/ + dao/.
factories/useCasesFactory.js instancia e inyecta los DAO y el servicio; container/ monta el router.
Los errores utilizan AppError y errorHandler con { "errorMsg": "..." }. Los datos se pierden al reiniciar.
Los servicios simulan notificaciones por consola. Las escrituras se serializan en la factory para impedir carreras entre solicitudes concurrentes.

## Decisiones y reglas
- Patente alfanumérica de 7 caracteres; se conserva exactamente como llega, sin normalización no exigida.
- Última lectura según orden de registro; no se inventan coordenadas ni se rechazan timestamps anteriores.
- Ambos incidentes pueden coexistir y cada uno se conserva históricamente; solo exceso de velocidad notifica.

## Pruebas
npm test ejecuta pruebas HTTP con Express y Zod, incluyendo casos válidos, inválidos y límites.
tests/requests.http contiene solicitudes manuales. No se necesita SMTP, base de datos ni credenciales.
