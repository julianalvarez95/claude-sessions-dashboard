Sí. Esto está bueno, pero para que **Claude Code** te implemente una v1 de verdad, yo lo volvería bastante más rígido y menos “inspiracional”.
Tomé como base tu spec original y la endurecí para ejecución. 

Mi opinión fuerte: la **v1 debe ser local-first, sin auth, sin DB, sin Electron, sin deploy público como requisito**. Claude Code corre principalmente en entorno local/CLI y, en sesiones locales, la ejecución de código y el acceso a archivos permanecen en la máquina del usuario; por eso la ruta más sensata para v1 es un dashboard en `localhost` con lectura directa del filesystem. ([Claude API Docs][1])

---

# PRD — Claude Sessions Dashboard v1

## 1. TL;DR

Construir un dashboard local para visualizar sesiones de Claude Code a partir de archivos de sesión en disco.
La v1 debe responder 4 preguntas sin fricción:

1. **¿En qué proyectos estoy invirtiendo más esfuerzo?**
2. **¿Cuándo estuve más activo?**
3. **¿Qué trabajé en cada sesión?**
4. **¿Qué puedo resumir esta semana como builder/PM?**

La v1 incluirá:

* ingestión local de sesiones desde disco
* agregaciones por día, semana y proyecto
* dashboard con:

  * heatmap de actividad
  * treemap por proyecto
  * cards de sesiones
  * vista “terrain” 3D de tokens
* generación de resumen semanal en Markdown
* modo mock para demo

La v1 **no** incluye:

* sincronización cloud
* multiusuario
* auth
* escritura sobre sesiones originales
* Electron como entrega obligatoria
* “abrir proyecto en Claude Code” si no se puede garantizar cross-platform de forma segura

---

## 2. Problema

Hoy, un builder que usa Claude Code de forma intensiva no tiene una forma clara de entender:

* cuánto esfuerzo dedica a cada proyecto
* cómo evoluciona su actividad a lo largo del tiempo
* qué sesiones fueron productivas vs exploratorias
* qué proyectos quedaron abandonados
* cómo convertir ese trabajo en un update claro para portfolio, stakeholders o contenido

El resultado: mucho trabajo valioso queda invisible.

---

## 3. Oportunidad

Este producto no solo visualiza actividad técnica.
Convierte sesiones de Claude Code en una **capa de observabilidad personal del proceso de construir**.

Eso tiene valor en tres niveles:

* **Operativo:** entender ritmo, foco y distribución de esfuerzo
* **Estratégico:** detectar proyectos activos, muertos y apuestas reales
* **Narrativo:** exportar “qué construí esta semana” sin reconstruir memoria manualmente

---

## 4. Objetivos

### Business Goals

* Crear un artefacto de portfolio diferenciador para AI builders / AI PMs
* Demostrar capacidad de transformar exhaust técnico en señal accionable
* Generar una base reutilizable para futuras capas premium:

  * insights de productividad
  * scoring de momentum
  * reportes automáticos
  * comparativas entre proyectos

### User Goals

* Ver rápidamente dónde invirtió más tiempo/esfuerzo
* Detectar proyectos calientes, fríos y abandonados
* Inspeccionar sesiones concretas sin abrir raw logs
* Generar un resumen semanal en Markdown listo para compartir

### Non-Goals

* reemplazar Claude Code
* editar sesiones
* colaboración entre usuarios
* analytics de equipo
* deploy SaaS público en v1
* exactitud perfecta de duración si el log no soporta esa señal
* inferencias “inteligentes” tipo LLM summary por sesión en la v1 base

---

## 5. Usuario objetivo

### Usuario principal

AI PM / solo builder / engineer-founder que usa Claude Code regularmente y trabaja en múltiples proyectos locales.

### Rasgos del usuario

* tiene varias carpetas/proyectos
* alterna entre exploración, construcción y debugging
* quiere entender patrón de trabajo, no solo mirar logs
* valora visuales expresivos, pero no tolera dashboards lentos o frágiles

---

## 6. Principios de producto

1. **Local-first o nada.**
   Si el producto no funciona con cero setup relevante, pierde su magia.

2. **Primero claridad, después espectáculo.**
   El 3D terrain es valioso si ayuda a detectar patrones. Si degrada UX, queda subordinado al resto.

3. **Una sesión debe contar una historia.**
   Cada card tiene que responder: qué proyecto, cuándo, cuánto consumió y qué se intentó hacer.

4. **La categorización debe ser explícita.**
   Nada de magia excesiva en el mapping de proyectos. Mejor reglas simples y editables.

5. **La demo no puede depender de tener historial real.**
   Mock data es requisito de producto, no accesorio.

---

## 7. User Stories

### Core

* Como builder, quiero ver mis sesiones agrupadas por proyecto para entender dónde va mi esfuerzo.
* Como builder, quiero ver un heatmap diario para detectar consistencia o picos de actividad.
* Como builder, quiero abrir una sesión y entender rápidamente su contexto sin leer JSONL.
* Como builder, quiero identificar proyectos inactivos para decidir si archivarlos o retomarlos.
* Como builder, quiero exportar un resumen semanal en Markdown para reutilizarlo en updates.

### Secondary

* Como builder, quiero probar el dashboard con datos mock si todavía no tengo sesiones locales disponibles.
* Como builder, quiero que el dashboard cargue incluso si algunos archivos están corruptos.

---

## 8. Alcance v1

## Incluido

* lectura local de sesiones desde una ruta configurable con default
* parser de JSONL tolerante a errores
* normalización de sesiones y mensajes
* agregaciones por:

  * día
  * semana
  * proyecto
  * sesión
* clasificación de proyecto por `project_path`
* dashboard único con 4 bloques:

  * KPI header
  * heatmap
  * treemap
  * terrain 3D
  * grid de session cards
* export de summary semanal en Markdown
* mock mode
* filtros básicos:

  * rango de fechas
  * proyecto
  * estado de actividad
* README con instalación y demo

## Excluido

* auth
* persistencia propia
* preferencias complejas de usuario
* edición manual de tags desde UI
* comparativas mes vs mes
* uso de LLM para resumir sesiones
* búsqueda full-text avanzada
* Electron empaquetado
* integración con claude.ai

---

## 9. UX — flujo detallado

## 9.1 First Run

1. Usuario clona repo e instala dependencias
2. Corre app en `localhost`
3. La app intenta leer sesiones desde ruta default
4. Si encuentra datos:

   * muestra dashboard poblado
5. Si no encuentra datos:

   * muestra empty state con dos CTAs:

     * “Load mock data”
     * “Configure sessions path”

### Opinión

No haría que el usuario edite código para configurar la ruta.
La v1 debe soportar:

* default path
* override por env var
* fallback a mock mode

---

## 9.2 Dashboard principal

### Header

Muestra:

* total de sesiones
* total de tokens
* proyectos activos
* días activos en rango
* proyecto top por tokens

### Heatmap

* visual tipo GitHub
* eje temporal diario
* hover muestra:

  * fecha
  * tokens
  * sesiones
  * top proyecto de ese día

### Treemap

* cada rectángulo = proyecto
* tamaño = tokens totales
* color = estado:

  * verde: activo reciente
  * amarillo: inactivo
  * gris: archivado/sin actividad prolongada

### Terrain 3D

* X = días
* Y = proyectos
* Z = tokens
* zoom/rotate/pan
* tooltip o panel lateral con detalle del “pico”

### Session Cards

Cada card muestra:

* nombre de proyecto
* fecha/hora de inicio
* duración estimada
* input tokens
* output tokens
* total tokens
* primer prompt truncado

En hover o expand:

* último prompt
* cantidad de mensajes
* estado derivado
* link/call-to-action de “open project path”

### Weekly Summary

* panel con preview Markdown
* botón copiar
* selector de semana
* estructura:

  * sesiones totales
  * tokens totales
  * proyectos activos
  * highlights por proyecto
  * proyectos sin actividad

---

## 10. Narrative

Cada sesión de Claude Code deja un rastro.
Ese rastro hoy vive enterrado en archivos locales, útil pero mudo. Este producto convierte ese exhaust en una narrativa visible del trabajo real: qué proyectos reciben atención, dónde se concentra la energía, qué ideas se enfrían y qué apuestas están ganando momentum.

Para un AI PM, esto no es vanity analytics. Es una forma de operar mejor.
Permite mirar el trabajo no solo como output de código, sino como un sistema de decisiones, foco y aprendizaje.

Cuando el usuario abre el dashboard, no debería sentir que está viendo logs bonitos.
Debería sentir: **“acá está mi ritmo de construcción”**.

Y cuando exporta el resumen semanal, el producto le devuelve algo aún más poderoso: una manera simple de traducir actividad técnica en una historia entendible para sí mismo, para su portfolio y para otros.

---

## 11. Requisitos funcionales

## 11.1 Ingesta de datos

El sistema debe:

* leer recursivamente archivos `.jsonl` bajo un directorio base
* ignorar archivos no JSONL
* parsear línea por línea
* tolerar líneas inválidas sin romper el proceso completo
* construir una entidad `Session` normalizada por archivo

### Reglas

* un archivo = una sesión
* si falta `session_id`, usar nombre de archivo como fallback
* si falta timestamp en mensajes, usar timestamp del primer mensaje válido
* si faltan tokens en un mensaje, asumir `0`
* si no hay prompts de usuario, la sesión igual aparece
* sesiones corruptas deben loguearse como warning, no como fatal

---

## 11.2 Clasificación de proyectos

El sistema debe derivar:

* `projectKey`: slug estable
* `projectName`: nombre legible
* `projectPath`: path original
* `projectStatus`: activo / inactivo / abandoned

### Lógica inicial

* `projectName` = último segmento legible del path
* `projectKey` = slug(path normalizado)
* `active` = actividad en últimos 7 días
* `inactive` = actividad entre 8 y 30 días
* `abandoned` = sin actividad hace más de 30 días

### Opinión

No metería taxonomy de “Experiments / POCs / Portfolio” en v1 salvo que tengas una fuente confiable.
En v1 eso debe ir como **heurística opcional** o config editable, no como verdad central.

---

## 11.3 Agregaciones

El sistema debe calcular:

### Por sesión

* total input tokens
* total output tokens
* total tokens
* message count
* first prompt
* last prompt
* first timestamp
* last timestamp
* duration estimate

### Por día

* total tokens
* total sesiones
* proyectos activos ese día

### Por semana

* total tokens
* total sesiones
* top 3 proyectos por tokens
* proyectos nuevos activos
* proyectos abandonados detectados

### Por proyecto

* total sesiones
* total input tokens
* total output tokens
* total tokens
* primer día activo
* último día activo
* días activos
* promedio tokens por sesión

---

## 11.4 Visualizaciones

### A. Activity Heatmap

**Must have**

* grid por día
* intensidad de color por tokens
* tooltip
* filtro por proyecto o all-projects

**Acceptance**

* renderiza 90 días por default
* responde en <150ms tras cambio de filtro en dataset mediano

### B. Project Treemap

**Must have**

* agrupación por proyecto
* color por estado
* tooltip con métricas clave
* click filtra cards y terrain

**Acceptance**

* los labels no deben romper layout
* si un proyecto es muy chico, al menos debe existir tooltip accesible

### C. Terrain 3D

**Must have**

* malla o barras 3D representando tokens
* interacción con mouse
* reset camera
* tooltip / hover data

**Acceptance**

* si WebGL falla, fallback a chart 2D simple
* no bloquear render inicial del dashboard

### D. Session Cards

**Must have**

* grid responsive
* first prompt visible
* expand/collapse
* orden default: más recientes primero
* click en proyecto aplica filtro global

**Acceptance**

* primer prompt truncado a 140 chars
* empty state claro si no hay sesiones en el filtro

---

## 11.5 Weekly Summary

El sistema debe generar Markdown con esta plantilla:

```md
# Weekly Builder Summary

## Overview
- Sessions: X
- Total tokens: Y
- Active projects: Z

## What I built
- Project A: ...
- Project B: ...
- Project C: ...

## Momentum
- Most active project: ...
- Longest session: ...
- Highest token day: ...

## At risk / inactive
- ...
```

### Reglas

* si no hay datos en la semana, generar summary vacío pero válido
* “What I built” se deriva de sesiones y prompts, no de LLM
* el usuario puede copiar Markdown desde UI

---

## 11.6 Mock Mode

Debe existir script de generación de datos mock con:

* 5–10 proyectos
* 60–120 días de actividad
* sesiones con distribución realista
* picos de actividad
* proyectos abandonados e intermitentes

### Objetivo

Permitir demo visual útil aunque el usuario no tenga sesiones locales.

---

## 12. Requisitos no funcionales

### Performance

* carga inicial con 1,000 sesiones en <3s en máquina moderna
* parseo incremental o memoizado si dataset es grande
* no recalcular agregaciones pesadas en cada render

### Reliability

* archivos corruptos no tumban la app
* logging de parsing errors visible en consola servidor
* UI muestra warning si parte del dataset fue omitido

### Security / Privacy

* no enviar datos fuera de la máquina por default
* no almacenar prompts en servicios externos
* modo local como comportamiento default

### Usability

* dashboard usable sin configuración avanzada
* filtros fáciles de resetear
* tooltips con lenguaje claro, no técnico

---

## 13. Arquitectura propuesta

## 13.1 Stack

* Next.js 14+ con App Router
* TypeScript
* Tailwind
* shadcn/ui
* D3 para heatmap y treemap
* Three.js o React Three Fiber para terrain
* Route Handlers server-side para lectura de filesystem

## 13.2 Decisiones de arquitectura

### Decisión 1: local server, no Vercel-first

**Por qué:** acceso a filesystem local es el core del valor.
**Impacto:** la v1 se optimiza para `localhost`.

### Decisión 2: sin DB

**Por qué:** source of truth = archivos de sesión.
**Impacto:** menos complejidad; parser + agregaciones en memoria.

### Decisión 3: parser desacoplado del formato

**Por qué:** el formato interno de logs puede evolucionar.
**Impacto:** crear capa adapter/normalizer.

### Decisión 4: visualizaciones desacopladas de data source

**Por qué:** mock y real data deben compartir contrato idéntico.
**Impacto:** componentes solo consumen view models.

---

## 14. Contratos de datos

```ts
export type RawMessage = {
  role?: "user" | "assistant" | string;
  content?: string | unknown;
  timestamp?: string;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
  };
};

export type ParsedSession = {
  sessionId: string;
  projectPath: string;
  projectKey: string;
  projectName: string;
  startedAt: string | null;
  endedAt: string | null;
  durationMs: number | null;
  messageCount: number;
  firstPrompt: string | null;
  lastPrompt: string | null;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  messages: RawMessage[];
  sourceFile: string;
  parseWarnings: string[];
};

export type ProjectAggregate = {
  projectKey: string;
  projectName: string;
  projectPath: string;
  status: "active" | "inactive" | "abandoned";
  totalSessions: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  activeDays: number;
  avgTokensPerSession: number;
};

export type DayAggregate = {
  date: string; // YYYY-MM-DD
  totalTokens: number;
  totalSessions: number;
  topProjectKey: string | null;
};

export type WeeklySummary = {
  weekStart: string;
  weekEnd: string;
  totalSessions: number;
  totalTokens: number;
  activeProjects: number;
  topProjects: Array<{
    projectKey: string;
    projectName: string;
    totalTokens: number;
    totalSessions: number;
  }>;
  inactiveProjects: Array<{
    projectKey: string;
    projectName: string;
    daysSinceLastActivity: number;
  }>;
  markdown: string;
};
```

---

## 15. API spec

## `GET /api/sessions`

### Query params

* `source=real|mock` default `real`
* `from=YYYY-MM-DD` opcional
* `to=YYYY-MM-DD` opcional
* `projectKey=string` opcional

### Response

```ts
type SessionsResponse = {
  meta: {
    source: "real" | "mock";
    sessionCount: number;
    projectCount: number;
    warningCount: number;
    generatedAt: string;
  };
  sessions: ParsedSession[];
  projects: ProjectAggregate[];
  days: DayAggregate[];
};
```

## `GET /api/summary`

### Query params

* `weekStart=YYYY-MM-DD`
* `source=real|mock`

### Response

```ts
type SummaryResponse = {
  summary: WeeklySummary;
};
```

## `POST /api/open-project`

**Opcional v1.1, no v1 core**

Rationale: abrir terminal/comando local introduce complejidad y surface area.
Yo lo sacaría del core v1.

---

## 16. Estados de UI

## Loading

* skeletons en header, heatmap, treemap y cards

## Empty — no sessions found

Mensaje:

* “No local Claude sessions found”
  CTAs:
* Load mock data
* Configure sessions path

## Partial failure

Mensaje:

* “Some session files could not be parsed”
  UI:
* warning banner con count de archivos omitidos

## No results for filters

Mensaje:

* “No sessions match current filters”
  CTA:
* Reset filters

---

## 17. Métricas de éxito

## Product metrics

* % de runs exitosos sin config manual
* tiempo hasta primer render útil
* % de sesiones parseadas vs encontradas
* uso de weekly summary copy action
* uso de mock mode

## UX success signals

* el usuario identifica su proyecto top en <10 segundos
* el usuario entiende si un proyecto está abandonado sin leer ayuda
* el summary semanal es usable sin edición mayor en al menos 1 de cada 2 semanas

---

## 18. Riesgos y mitigaciones

### Riesgo 1: formato de logs de Claude cambia

**Mitigación:** adapter layer + parse warnings + test fixtures versionados

### Riesgo 2: performance mala con muchos archivos

**Mitigación:** cache en memoria por mtime + parsing lazy + agregaciones memoizadas

### Riesgo 3: 3D terrain se siente gimmick

**Mitigación:** fallback 2D + prioridad visual secundaria frente a heatmap/treemap

### Riesgo 4: prompts contienen info sensible

**Mitigación:** local-only, sin envío remoto, toggle para ocultar prompt preview en UI

### Riesgo 5: paths cross-platform

**Mitigación:** env var para override + helper por OS + mensajes de error claros

---

## 19. Acceptance Criteria — cerradas y verificables

### Data ingestion

* [ ] La app detecta una ruta base de sesiones por default y permite override vía env var
* [ ] La app parsea todos los `.jsonl` válidos encontrados bajo la ruta
* [ ] Líneas inválidas no rompen la carga completa
* [ ] Cada sesión expone first prompt, last prompt, tokens y duración estimada

### Aggregations

* [ ] Existen agregaciones por día, semana y proyecto
* [ ] Cada proyecto tiene estado derivado (`active`, `inactive`, `abandoned`)
* [ ] El top proyecto por tokens se calcula correctamente

### Dashboard

* [ ] Header con KPIs visibles al cargar
* [ ] Heatmap interactivo con tooltip
* [ ] Treemap interactivo con color por estado
* [ ] Terrain 3D con zoom/rotate y fallback si falla WebGL
* [ ] Session cards expandibles y ordenadas por recencia

### Weekly summary

* [ ] El usuario puede seleccionar semana y copiar Markdown generado
* [ ] El summary incluye overview, top projects y proyectos inactivos

### Demoability

* [ ] Existe `mock mode`
* [ ] Existe script reproducible para generar mock data
* [ ] El README explica real mode vs mock mode

### Reliability

* [ ] La UI muestra warning banner si hubo archivos omitidos
* [ ] Empty state funciona sin crash cuando no hay sesiones

---

## 20. Milestones & Sequencing

## Milestone 1 — Data foundation (`~1–2 weeks`)

* parser JSONL
* normalización
* agregaciones
* fixtures y mock data
* endpoints base

## Milestone 2 — Core dashboard (`~1 week`)

* KPI header
* heatmap
* treemap
* filtros globales
* cards de sesiones

## Milestone 3 — 3D layer (`~1 week`)

* terrain map
* interactions
* tooltip/panel lateral
* fallback 2D

## Milestone 4 — PM layer (`~0.5–1 week`)

* weekly summary markdown
* copy action
* inactive project detection
* polish de empty/error states

## Milestone 5 — Hardening (`~0.5–1 week`)

* performance
* README
* screenshots/GIF
* QA manual con dataset real + mock

---

## 21. QA plan

### Unit tests

* parser línea válida / inválida
* agregación por proyecto
* cálculo de duración
* clasificación de estados

### Integration tests

* `/api/sessions` con dataset real fixture
* `/api/summary` con semana vacía y poblada

### Manual QA

* sin sesiones
* con mock data
* con 1 proyecto
* con múltiples proyectos
* con archivos corruptos
* con WebGL deshabilitado

---

## 22. Decisiones abiertas

1. ¿La ruta `~/.claude/projects/` será fija o debemos soportar múltiples roots desde v1?
2. ¿“duración” se calcula con primer/último timestamp o necesitamos heurística adicional?
3. ¿“What I built” en el weekly summary debe ser estrictamente extractivo o puede derivar bullets a partir de prompts?
4. ¿El estado “terminated/completed” existe de verdad o solo podemos inferir `abandoned`/`active`?
5. ¿Queremos mostrar prompts completos o con redacción/ocultamiento opcional?

---

# Prompt listo para Claude Code

Úsalo casi tal cual para implementación.

````md
Implementa una v1 de un producto llamado **Claude Sessions Dashboard** usando Next.js + TypeScript + Tailwind + shadcn/ui.

## Product goal
Construir un dashboard local-first que lea sesiones de Claude Code desde archivos `.jsonl` en disco, procese métricas por sesión/proyecto/día, y muestre visualizaciones interactivas para entender actividad de desarrollo.

## Hard constraints
- La app debe correr localmente en `localhost`
- No usar base de datos
- No usar auth
- Source of truth = archivos locales `.jsonl`
- Debe existir modo `mock` si no hay sesiones reales
- Debe tolerar archivos corruptos sin romper la app
- Debe priorizar claridad y robustez sobre complejidad visual
- Electron NO es parte de v1 core

## Tech stack
- Next.js App Router
- TypeScript
- Tailwind
- shadcn/ui
- D3 para heatmap y treemap
- Three.js o React Three Fiber para terrain 3D
- Route Handlers server-side para leer filesystem

## File structure target
src/
  app/
    page.tsx
    api/
      sessions/route.ts
      summary/route.ts
  components/
    DashboardHeader.tsx
    FiltersBar.tsx
    ActivityHeatmap.tsx
    ProjectTreemap.tsx
    TerrainMap.tsx
    SessionCard.tsx
    SessionGrid.tsx
    WeeklySummary.tsx
    EmptyState.tsx
    ErrorBanner.tsx
  lib/
    parser.ts
    aggregations.ts
    project-classifier.ts
    summary.ts
    mock-data.ts
    cache.ts
    types.ts
    utils.ts
  hooks/
    useSessions.ts

## Required behavior

### Data ingestion
- Leer recursivamente archivos `.jsonl` bajo una ruta base
- Default path configurable por env var
- Parsear línea por línea
- Ignorar líneas inválidas con warnings
- Si falta `session_id`, usar filename
- Si faltan tokens, asumir 0
- Si faltan prompts, igual incluir sesión

### Derived data
Calcular:
- por sesión: first prompt, last prompt, input/output/total tokens, timestamps, duración estimada
- por día: total tokens, total sesiones
- por proyecto: total sesiones, total tokens, estado activo/inactivo/abandoned
- por semana: resumen para export Markdown

### UI
La home debe incluir:
1. header con KPIs
2. barra de filtros
3. heatmap de actividad diaria
4. treemap por proyecto
5. terrain 3D por días x proyectos x tokens
6. grid de session cards
7. panel de weekly summary en Markdown

### Filters
- date range
- project
- activity status

### Empty states
- si no hay sesiones reales: mostrar CTA para cargar mock data
- si filtros no devuelven nada: CTA reset filters

### Error handling
- mostrar warning banner si algunos archivos no pudieron parsearse
- nunca romper la carga total por un archivo corrupto

## Data contracts
Usa estos tipos como base:

```ts
export type ParsedSession = {
  sessionId: string;
  projectPath: string;
  projectKey: string;
  projectName: string;
  startedAt: string | null;
  endedAt: string | null;
  durationMs: number | null;
  messageCount: number;
  firstPrompt: string | null;
  lastPrompt: string | null;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  messages: Array<{
    role?: string;
    content?: string | unknown;
    timestamp?: string;
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
    };
  }>;
  sourceFile: string;
  parseWarnings: string[];
};
````

## Project status rules

* active: actividad en últimos 7 días
* inactive: 8 a 30 días
* abandoned: más de 30 días

## API routes

### GET /api/sessions

Devuelve:

* meta
* sessions
* projects
* days

### GET /api/summary?weekStart=YYYY-MM-DD

Devuelve summary semanal y markdown renderizable/copiable

## Performance

* soportar ~1000 sesiones sin colapsar
* memoizar agregaciones
* no recalcular visualizaciones innecesariamente
* terrain debe tener fallback 2D si falla WebGL

## Deliverables

* código funcionando
* README con setup, env vars, mock mode y real mode
* script para generar mock data
* app usable con datos mock aunque no haya sesiones reales

## Implementation order

1. definir tipos
2. parser y fixtures
3. agregaciones
4. API routes
5. UI shell + header + filters
6. heatmap
7. treemap
8. session cards
9. weekly summary
10. terrain 3D
11. hardening + README

## Important

No improvises product decisions fuera de este spec.
Si algo es ambiguo, elige la opción más simple y explícitala en comentarios del código o README.

```

---

# Mi feedback como SR PM

Lo más importante que mejoré respecto al spec original:

- le saqué ambigüedad de alcance
- convertí ideas visuales en contratos implementables
- bajé el riesgo del filesystem a una estrategia local-first coherente
- dejé claro qué entra y qué no entra en v1
- agregué data contracts, estados de error y orden de implementación

Mi recomendación fuerte: **no vendas esta v1 como “analytics product”**.  
Véndela como **“developer activity observability for AI builders”**. Suena más serio, más propio y menos gimmicky.

¿Querés que ahora lo convierta en una versión todavía más operativa, tipo **Engineering Spec + task breakdown por archivo para Claude Code**?
::contentReference[oaicite:2]{index=2}
```

[1]: https://docs.anthropic.com/en/docs/claude-code/quickstart "Quickstart - Claude Code Docs"

