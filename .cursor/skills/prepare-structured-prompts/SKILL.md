---
name: prepare-structured-prompts
description: Reestructura prompts crudos en plantillas claras (rol, contexto, objetivo, restricciones, formato, criterios de éxito) sin ampliar el alcance del texto original. Usar cuando el usuario pida mejorar, refinar o aplicar prompt engineering, plantillas de prompt, o definir rol y objetivo para un LLM.
---

# Preparación de prompts estructurados

## Cuándo aplicar

- El usuario pide estructurar, refinar o «profesionalizar» un prompt.
- Entrega texto crudo, notas sueltas o un objetivo ambiguo y quiere una versión lista para usar con un LLM.

## Entrada

- Tratar el mensaje del usuario (o el fragmento que indique) como **prompt original**.
- Si el contenido es insuficiente para inferir un único objetivo, hacer **como máximo 1–2 preguntas** y solo si sin ellas no se puede cumplir el pedido.

## Análisis previo (interno)

Antes de escribir la salida estructurada, de forma breve:

1. Identificar **un objetivo principal** del prompt original.
2. Añadir **sub-objetivos** únicamente si aparecen explícitamente en el original.
3. Anotar **límites** implícitos o explícitos (qué no debe hacer el modelo).

No incluir este análisis en la respuesta al usuario salvo que pida explícitamente el razonamiento.

## Salida esperada

Entregar **un único bloque en markdown** con estas secciones (omitir una sección solo si el original no aporta nada relevante y añadir una línea «No especificado en el prompt original» cuando convenga):

| Sección | Contenido |
|--------|-----------|
| **Rol** | Persona o expertise del modelo, solo si mejora precisión de tono o dominio. |
| **Contexto** | Audiencia, dominio, datos o supuestos que el original menciona o presupone. |
| **Objetivo** | Objetivo principal y secundarios **citados o claramente implicados** por el original. |
| **Alcance y exclusiones** | Qué entra y qué queda fuera; usar «no incluir …» para evitar deriva respecto al original. |
| **Restricciones** | Idioma, extensión, tono, nivel de detalle, uso de herramientas o datos si aplica. |
| **Formato de respuesta deseada** | Estructura pedida: secciones, listas, tablas, código, etc. |
| **Criterios de éxito** | Cómo comprobar que la respuesta del modelo cumple el pedido. |

## Reglas anti-deriva

- No añadir requisitos, entregables ni criterios que **no estén** en el prompt original (salvo para explicitar exclusiones que preserven ese alcance).
- No inventar datos, métricas ni contexto de negocio no mencionados.
- Si el original es **contradictorio**, indicarlo en una línea y proponer la interpretación más fiel al texto; no fusionar requisitos incompatibles sin advertirlo.

## Ejemplo mínimo

**Prompt original:** «Explica qué es REST, corto, para juniors.»

**Salida estructurada (plantilla rellenada):**

```markdown
## Rol
Experto en arquitectura web que explica conceptos a desarrolladores junior.

## Contexto
Lectores con poca experiencia en APIs y protocolos web.

## Objetivo
Explicar qué es REST de forma breve.

## Alcance y exclusiones
Incluir solo definición y idea general de REST. No incluir tutoriales paso a paso ni comparaciones extensas con otros estilos arquitectónicos salvo una mención opcional si aporta claridad en una frase.

## Restricciones
- Respuesta corta.
- Lenguaje accesible para juniors.

## Formato de respuesta deseada
Párrafos breves o lista corta; sin jerga sin definir.

## Criterios de éxito
Un junior entiende la idea de REST y para qué sirve en APIs, sin abrumar con detalle.
```
