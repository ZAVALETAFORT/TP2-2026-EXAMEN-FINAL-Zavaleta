# Modelo 1 - Turnos médicos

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
| POST | /turnos | 201 |
| GET | /turnos | 200 |
| DELETE | /turnos/:id | 204 |

## Arquitectura
index.js → routes/ → schemas + middlewares/ → controllers/ → useCases/ → models/ + dao/.
factories/useCasesFactory.js instancia e inyecta los DAO y el servicio; container/ monta el router.
Los errores utilizan AppError y errorHandler con { "errorMsg": "..." }. Los datos se pierden al reiniciar.
Los servicios simulan notificaciones por consola. Las escrituras se serializan en la factory para impedir carreras entre solicitudes concurrentes.

## Decisiones y reglas
- UUID generado por Node, cupo 3 por fecha/especialidad, duplicidad 409.
- DELETE elimina y libera el cupo. DNI y paciente identifican el comprobante simulado; el enunciado no provee email.
- Se permite cualquier fecha ISO válida; no se exige que sea futura.

## Pruebas
npm test ejecuta pruebas HTTP con Express y Zod, incluyendo casos válidos, inválidos y límites.
tests/requests.http contiene solicitudes manuales. No se necesita SMTP, base de datos ni credenciales.
