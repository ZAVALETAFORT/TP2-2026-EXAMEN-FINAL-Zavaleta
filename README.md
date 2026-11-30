# TP2 — Cursos e inscripciones universitarias

Administra cursos y sus inscripciones con control de cupos y turnos. Simulacro de examen final de Taller de Programación 2.

## Requisitos e instalación

Node.js 22.9 o superior, npm y Git. No requiere base de datos ni credenciales.

```bash
git clone --branch simulacro/06-cursos-universitarios https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta.git
cd TP2-2026-EXAMEN-FINAL-Zavaleta
npm ci
cp .env.example .env
npm start
```

La API escucha en http://localhost:8080. En Windows puede copiarse .env.example a .env manualmente. PORT permite cambiar el puerto. Los datos en RAM se pierden al reiniciar.

| Comando | Uso |
|---|---|
| npm start | Iniciar API |
| npm run dev | Iniciar con recarga automática |
| npm test | Ejecutar pruebas automatizadas |

## Endpoints

| Método | Ruta | Éxito | Función |
|---|---|---|---|
| POST | `/cursos` | 201 | Alta de curso |
| POST | `/inscripciones` | 201 | Inscribir alumno |
| GET | `/cursos/:codigo/inscriptos` | 200 | Curso, inscriptos y cupos |

Los cuerpos usan JSON. Los errores controlados devuelven `{"errorMsg":"mensaje"}` con el código HTTP correspondiente.

## Arquitectura

La solicitud pasa de routes a middlewares/schemas, controllers y useCases; los casos de uso reciben sus dependencias desde container y operan sobre models y DAO.

| Archivo o carpeta | Responsabilidad |
|---|---|
| index.js | Arranque de Express, JSON, rutas y manejo global de errores |
| config/ | Configuración |
| container/container.js | Instancias de DAO e inyección directa de dependencias |
| routes/routes.js | Endpoints y validaciones previas |
| controllers/Controller.js | Entrada y respuesta HTTP |
| schemas/ | Validación con Zod |
| models/ | Entidades y reglas del dominio |
| useCases/ | Operaciones y reglas de negocio |
| dao/MemoryDao.js | Persistencia en memoria; copias con structuredClone |
| notifications/consoleNotifier.js | Notificaciones simuladas por consola |
| errors/ y middlewares/ | AppError, validación y errores HTTP |
| tests/ | Pruebas automatizadas y solicitudes manuales |

### Casos de uso

| Archivo | Función |
|---|---|
| useCases/create.js | Da de alta un curso sin duplicar su código. |
| useCases/inscribir.js | Verifica curso, cupo y turno, persiste la inscripción, cierra el curso si corresponde y notifica. |
| useCases/getInscriptos.js | Consulta curso, alumnos y cupos restantes. |

## Reglas y decisiones

- El código tiene 6 caracteres; se admite guion por el ejemplo TP2-01. El enunciado no especifica datos ni reglas de correlatividades, por lo que no se inventan.
- Curso cerrado devuelve 400; cupo agotado mientras todavía está abierto devuelve 409. Se rechaza duplicar alumno/curso.
- El último lugar cierra el curso. La inscripción devuelve cursoCerrado; las notificaciones son por consola.
- Las escrituras se serializan en el container para evitar carreras en un único proceso; no hay transacciones entre DAOs distintos.

## Cómo probar

Abrir tests/requests.http en VS Code con REST Client y ejecutar los bloques en orden. También pueden copiarse a Postman. Cambiar @baseUrl si se modifica PORT.

| Paso | Resultado esperado | Solicitud |
|---|---|---|
| 1 | Crear curso (201) | `POST /cursos` |
| 2 | Crear otro curso del mismo turno (201) | `POST /cursos` |
| 3 | Inscripción y cierre (201) | `POST /inscripciones` |
| 4 | Superposición horaria (409) | `POST /inscripciones` |
| 5 | Curso cerrado (400) | `POST /inscripciones` |
| 6 | Consultar inscriptos (200) | `GET /cursos/TP2-01/inscriptos` |

Ejecutar `npm test` desde la raíz. Las pruebas usan un servidor Express aislado, sin necesidad de iniciar npm start. Modificar los datos al comienzo de tests/api.test.js y las comprobaciones explícitas del flujo.

## Adaptación

Cambiar los modelos, schemas y casos de uso según la consigna; ajustar rutas, controlador y container. Actualizar los ejemplos y tests. Quitar código no utilizado. No versionar .env ni node_modules.
