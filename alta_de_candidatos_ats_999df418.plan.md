---
name: Alta de candidatos ATS
overview: "Implementar el flujo “añadir candidato” alineado con React + Express + Prisma + PostgreSQL del README: modelo y API en backend, dashboard y formulario en frontend, y una batería de comprobaciones funcionales contra [detalle-requisito.md](detalle-requisito.md)."
todos:
  - id: backend-schema-api
    content: Prisma Candidate + migración, multer, POST /api/candidates con validación y almacenamiento CV
    status: in_progress
  - id: backend-tests-security
    content: Tests supertest, alinear app.test con rutas reales, .gitignore uploads, mensajes de error seguros
    status: pending
  - id: frontend-dashboard-form
    content: Dashboard con CTA, formulario completo, FormData, estados éxito/error/red, a11y y responsive
    status: pending
  - id: validacion-checklist
    content: Checklist funcional vs detalle-requisito + build/test manual E2E con Postgres
    status: pending
isProject: false
---

# Plan: alta de candidatos (backend / frontend / validación)

## Contexto técnico actual

- **Arquitectura** ([README.md](README.md)): frontend CRA en `:3000`, backend Express en `:3010`, Prisma + PostgreSQL vía Docker.
- **Backend** ([backend/src/index.ts](backend/src/index.ts)): CORS ya habilitado; solo rutas de saludo. **Prisma** ([backend/prisma/schema.prisma](backend/prisma/schema.prisma)): solo modelo `User`; hace falta persistencia de candidatos.
- **Frontend** ([frontend/src/App.tsx](frontend/src/App.tsx)): pantalla de estado del API; no hay “dashboard reclutador” ni formulario.

---

## Backend (tareas independientes)

1. **Modelo de datos Prisma**

   - Añadir modelo `Candidate` (o nombre equivalente) con campos alineados al requisito: `firstName`, `lastName`, `email` (único recomendado para evitar duplicados), `phone`, `address`, `education`, `workExperience` (texto o JSON según preferencia; texto es más simple y cumple el formulario).
   - Campos de CV: `cvOriginalName`, `cvStoredPath` o `cvMimeType` + ruta; timestamp `createdAt`.
   - Ejecutar migración (`prisma migrate`) y `prisma generate`.

2. **Subida de archivos**

   - Dependencia tipo **multer** (multipart) con:
     - Límite de tamaño (p. ej. 5–10 MB).
     - Filtro por extensión/MIME: **solo `.pdf` y `.docx`** (coincide con el requisito).
   - Carpeta dedicada (p. ej. `backend/uploads/cvs/`) **fuera de `public`**, creada en arranque si no existe; nombres de archivo únicos (UUID) para no colisionar ni exponer datos en el nombre.

3. **Endpoint de creación**

   - `POST /api/candidates` (o `/api/recruiter/candidates`) con **multipart/form-data**: campos de texto + un campo archivo opcional `cv` (si el requisito exige “opción de cargar”, el CV puede ser opcional; si se interpreta obligatorio, validar presencia — el documento dice “Opción de cargar”, por tanto **CV opcional** es coherente).
   - **Validación servidor**: obligatorios (nombre, apellido, email, teléfono, dirección, educación, experiencia según criterio de “datos completos”), formato de email (regex o librería ligera), longitudes máximas para evitar abusos.
   - Respuestas JSON claras: `201` con datos mínimos del candidato creado; `400` con detalles de validación; `409` si email duplicado; `500` con mensaje genérico (sin filtrar stack ni detalles internos).

4. **Seguridad y privacidad (explícito en el requisito)**

   - No registrar en logs el contenido completo del formulario ni rutas con PII innecesaria.
   - Cabeceras básicas: considerar **helmet** (opcional pero alineado con buenas prácticas Express).
   - CORS: mantener `origin: true` en desarrollo o restringir a `http://localhost:3000` en variable de entorno para producción.
   - `.gitignore`: asegurar que `uploads/` no se versiona si contiene datos reales.

5. **Pruebas automatizadas backend**

   - Ajustar [backend/src/tests/app.test.ts](backend/src/tests/app.test.ts) (hoy espera `Hello World!` mientras el servidor responde `Hola LTI!` — conviene alinear).
   - Añadir tests con **supertest** para: creación válida (con y sin CV), rechazo por email inválido/faltante, rechazo por tipo de archivo no permitido, manejo de duplicado de email si aplica.

---

## Frontend (tareas independientes)

1. **Dashboard del reclutador**

   - Vista principal con título/contexto ATS y **botón o enlace muy visible** (“Añadir candidato”) que navegue o abra el flujo de formulario (estado local en `App` o componente hijo; no hace falta React Router si solo hay dos vistas).

2. **Formulario de alta**

   - Campos: nombre, apellido, correo, teléfono, dirección, educación, experiencia laboral.
   - **`<input type="file">`** con `accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"` y texto de ayuda.
   - **Validación en cliente**: obligatorios no vacíos, email con patrón razonable, coherencia antes de enviar (reduce idas al servidor).

3. **Envío y UX**

   - `fetch` con **`FormData`** hacia `${apiBase}/api/candidates` (mismo `apiBase` que ya usa [frontend/src/App.tsx](frontend/src/App.tsx)).
   - Estados: cargando, éxito, error.
   - **Mensaje de confirmación** tras éxito explícito (“El candidato fue añadido al sistema” o similar).
   - **Errores de red / 5xx**: mensaje claro (reutilizar el estilo de error ya presente en la app).
   - **Errores 400**: mostrar mensajes devueltos por el API de forma legible.

4. **Accesibilidad y multi-dispositivo**

   - Asociar **`<label htmlFor>`** a cada control; mensajes de error con **`role="alert"`** o **`aria-live="polite"`** en el contenedor de feedback.
   - Layout responsive con CSS existente ([frontend/src/App.css](frontend/src/App.css)): rejilla o ancho máximo, botones táctiles razonables.

5. **Pruebas frontend (opcional pero recomendable)**

   - Test RTL: render del botón, validación básica al enviar vacío, mock de `fetch` para éxito/error.

---

## Flujo de datos (referencia)

```mermaid
sequenceDiagram
  participant R as Reclutador_UI
  participant B as Express_API
  participant P as Prisma
  participant FS as Disco_uploads

  R->>B: POST multipart FormData
  B->>B: Validar campos y archivo
  alt CV presente
    B->>FS: Guardar PDF_DOCX
  end
  B->>P: create Candidate
  P-->>B: registro
  B-->>R: 201 JSON confirmación
```

---

## Validación funcional frente a [detalle-requisito.md](detalle-requisito.md)

Checklist manual (y apoyo con tests donde existan):

| Criterio | Cómo comprobar |

|----------|----------------|

| Acción visible en el dashboard para añadir candidato | Abrir app: el CTA principal lleva al formulario. |

| Formulario con todos los campos indicados | Revisar lista de inputs y que se envíen en el `FormData`. |

| Validación: obligatorios, email válido, completitud | Enviar vacío / email mal formado → mensajes en UI; mismo caso vía API → 400. |

| Adjuntar CV PDF o DOCX | Subir `.pdf` y `.docx` con éxito; subir `.exe` o `.txt` → rechazo claro. |

| Confirmación tras alta exitosa | Tras 201, mensaje explícito de alta correcta. |

| Fallo servidor/conexión | Parar backend o URL errónea → mensaje de error comprensible. |

| Frontend + backend alineados | Un solo contrato `POST /api/candidates` documentado brevemente (comentario o README mínimo si el curso lo pide). |

| Seguridad/privacidad abordada | Revisar: límites de archivo, tipos permitidos, no filtrar stack al cliente, uploads no versionados, validación en servidor siempre. |

| Usable en distintos tamaños y navegadores | Probar Chrome/Firefox/Edge y ventana estrecha; teclado y foco en formulario. |

| Autocompletado educación/experiencia | **Opcional** según el documento; puede quedar fuera del alcance inicial o como mejora posterior con endpoint de sugerencias. |

---

## Orden de implementación sugerido

1. Backend: schema + migración + endpoint + multer + tests.
2. Frontend: dashboard + formulario + integración + a11y/responsive.
3. Validación: ejecutar checklist + `npm test` / `npm run build` en ambos paquetes y prueba end-to-end manual con Docker DB levantado.