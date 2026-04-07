## Rol
Profesional que diseña o implementa funcionalidades de producto en un ATS (por ejemplo desarrollador full-stack, equipo técnico o analista que traduce historias de usuario en especificación/implementación).

## Contexto
- Usuario final: reclutador que trabaja desde el dashboard del ATS.
- Objetivo de negocio: gestionar datos de candidatos y procesos de selección de forma eficiente.
- El texto original incluye historia de usuario, criterios de aceptación, notas de UX, tareas técnicas y requisitos de seguridad/privacidad.

## Objetivo
- **Principal:** Permitir añadir candidatos al sistema ATS desde el flujo del reclutador.
- **Secundarios (explícitos en el original):** Capturar información del candidato mediante formulario; validar datos; permitir subir CV en PDF o DOCX; confirmar el alta; manejar errores (p. ej. fallo de conexión con el servidor); que la funcionalidad sea accesible y compatible en distintos dispositivos y navegadores; implementar interfaz y backend; cuidar seguridad y privacidad de los datos del candidato.
- **Mejora opcional (nota, no obligatoria):** Valorar integrar autocompletado en educación y experiencia laboral basado en datos ya existentes en el sistema.

## Alcance y exclusiones
**Incluir:**
- Botón o enlace claramente visible en la página principal del dashboard del reclutador para añadir un nuevo candidato.
- Formulario al elegir “añadir candidato” con campos para: nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.
- Validación: datos completos y correctos; correo con formato válido; campos obligatorios no vacíos.
- Opción de cargar CV del candidato en PDF o DOCX.
- Mensaje de confirmación tras envío exitoso indicando que el candidato fue añadido al sistema.
- Mensajes adecuados ante errores (p. ej. fallo de conexión con el servidor).
- Requisitos de accesibilidad y compatibilidad multi-dispositivo y multi-navegador.
- Interfaz intuitiva y fácil de usar para reducir tiempo de formación de reclutadores nuevos.
- Tareas técnicas: UI del formulario; backend para procesar el formulario; seguridad y privacidad de los datos del candidato.

**No incluir (no especificado en el prompt original):** Flujos posteriores al alta (edición masiva, pipelines, notificaciones, permisos por rol distintos de “reclutador”, integraciones externas concretas, retención legal detallada, ni definición de stack o arquitectura concreta salvo lo inferible de “frontend/backend” y “servidor”.

## Restricciones
- Respetar literalmente los criterios de aceptación y las notas; el autocompletado de educación/experiencia es una posibilidad a considerar, no un requisito cerrado.
- Cumplir accesibilidad y compatibilidad en la medida en que el original lo exige (sin inventar estándares WCAG concretos no mencionados).
- Tratar seguridad y privacidad como requisito explícito de las tareas técnicas, sin añadir normativas o certificaciones no citadas.

## Formato de respuesta deseada
No especificado en el prompt original para la salida del modelo (el original describe el producto, no el formato del documento de respuesta). Si se usa con un LLM, conviene acordar aparte si se espera backlog, diseño de API, mockups, checklist de pruebas, etc.

## Criterios de éxito
- Desde el dashboard del reclutador existe una acción visible para añadir candidato.
- El formulario incluye los campos indicados y valida obligatorios, correo válido y coherencia básica de completitud.
- Se puede adjuntar CV en PDF o DOCX.
- Tras un envío correcto se muestra confirmación de alta exitosa.
- Ante fallos (p. ej. servidor/conexión) el usuario recibe un mensaje claro.
- La experiencia es usable en distintos dispositivos y navegadores y razonablemente accesible según lo pedido.
- Existen piezas de frontend y backend alineadas con el flujo y se aborda explícitamente seguridad y privacidad de los datos del candidato.
- La UI es intuitiva para reclutadores nuevos; si se implementa autocompletado, debe basarse en datos preexistentes en el sistema tal como sugiere la nota.