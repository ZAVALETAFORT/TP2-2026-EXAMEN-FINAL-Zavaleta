# Modelo 5 - HelpDesk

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
| POST | /tickets | 201 |
| GET | /tickets | 200 |
| PATCH | /tickets/:id | 200 |

## Arquitectura
index.js → routes/ → schemas + middlewares/ → controllers/ → useCases/ → models/ + dao/.
factories/useCasesFactory.js instancia e inyecta los DAO y el servicio; container/ monta el router.
Los errores utilizan AppError y errorHandler con { "errorMsg": "..." }. Los datos se pierden al reiniciar.
Los servicios simulan notificaciones por consola. Las escrituras se serializan en la factory para impedir carreras entre solicitudes concurrentes.

## Decisiones y reglas
- Prioridad crítica por infraestructura o >=50 usuarios; alta entre 10 y 49; normal en los demás casos. Solo crítica notifica.
- Todos comienzan ABIERTOS. PATCH admite EN_PROGRESO y RESUELTO. RESUELTO es terminal incluso si se repite el mismo estado.
- El enunciado no exige pasar por EN_PROGRESO antes de resolver.

## Pruebas
npm test ejecuta pruebas HTTP con Express y Zod, incluyendo casos válidos, inválidos y límites.
tests/requests.http contiene solicitudes manuales. No se necesita SMTP, base de datos ni credenciales.
