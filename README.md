# Modelo 4 - Billetera virtual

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
| POST | /cuentas | 201 |
| POST | /transferencias | 201 |
| GET | /cuentas/:alias | 200 |
| GET | /auditoria/sospechosas | 200 |

## Arquitectura
index.js → routes/ → schemas + middlewares/ → controllers/ → useCases/ → models/ + dao/.
factories/useCasesFactory.js instancia e inyecta los DAO y el servicio; container/ monta el router.
Los errores utilizan AppError y errorHandler con { "errorMsg": "..." }. Los datos se pierden al reiniciar.
Los servicios simulan notificaciones por consola. Las escrituras se serializan en la factory para impedir carreras entre solicitudes concurrentes.

## Decisiones y reglas
- Alias único, sensible a mayúsculas según cadena recibida. Estado normal CONFIRMADA (no definido por el enunciado), sospechosa si monto > 500000.
- Escrituras de cuentas serializadas; replaceMany prepara ambos saldos y publica el array en una única asignación. No existe transacción entre cuentas y auditoría, que son DAOs separados.
- Se usa Number como exige el enunciado (no es una implementación financiera de producción; puede presentar redondeo binario). Notificación simulada al titular; no se suministra email.
- Solo se conserva historial de transferencias sospechosas, como solicita la consigna.

## Pruebas
npm test ejecuta pruebas HTTP con Express y Zod, incluyendo casos válidos, inválidos y límites.
tests/requests.http contiene solicitudes manuales. No se necesita SMTP, base de datos ni credenciales.
