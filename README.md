# ERP-CRM Quiz · Plataforma de estudio

Sitio web estático e interactivo para estudiar **ERP-CRM** mediante preguntas tipo test. Incluye **86 preguntas**: una por cada diapositiva evaluable de los dos temas del curso.

- **Tema 1 · Introducció als ERP-CRM:** 47 preguntas (diapositivas 2–48).
- **Tema 2 · Instal·lació i Configuració ERP-CRM:** 39 preguntas (diapositivas 2–40).

Cada pregunta tiene 4 opciones (A–D), una única respuesta correcta, dificultad media-alta/alta y una explicación razonada.

## Funcionalidades

- **Selector de temas antes de cada quiz**
  - Antes de empezar cualquier sesión (estudio, examen o repaso) se abre un selector para elegir qué bloques o diapositivas entran.
  - Los **86 diapositivas evaluables** están organizadas en **12 bloques temáticos** en tarjetas compactas, con su número de diapositiva y una frase sobre lo que trata cada una.
  - Cada bloque tiene acciones rápidas: **«Solo este tema»** deja seleccionado únicamente ese bloque, **«Añadir» / «Quitar»** lo suma o lo saca de la selección actual y **«Ver diapositivas»** despliega la lista para afinar pregunta a pregunta.
  - También hay casilla de grupo con estado parcial, selección individual, búsqueda por texto (que despliega automáticamente los bloques con resultados) y botones rápidos «Todo», «Nada», «Tema 1» y «Tema 2».
  - Solo se pregunta lo seleccionado; la selección se guarda en el navegador y se recupera en la siguiente sesión.
  - El repaso (preguntas falladas) y la repetición de una sesión reutilizan solo las preguntas que corresponden a ese repaso o sesión, sin modificar la selección guardada de estudio y examen.
- **Tres modos de estudio**
  - **Estudio:** corrección inmediata con explicación tras confirmar cada respuesta. Si fallas, ves tu respuesta, la respuesta correcta y una explicación clara del porqué.
  - **Examen:** sabrás al instante si aciertas o fallas cada pregunta. Si fallas, verás tu respuesta, la respuesta correcta marcada en verde y su explicación en el momento; si aciertas, la explicación completa queda para el final. Al terminar se muestran tu nota, tus estadísticas y todas las soluciones explicadas.
  - **Repaso:** sesión centrada solo en las preguntas falladas de la última sesión, con la misma corrección explicada inmediata.
- **Aleatorización**
  - Barajado de preguntas por defecto (dentro de la selección elegida).
  - Restauración del **orden original de PowerPoint** (Tema 1 y después Tema 2).
  - Barajado opcional de las 4 opciones conservando la respuesta correcta.
- **Resultados**
  - Botón **«Detener y ver resultados»** en la barra superior del quiz (estudio, examen o repaso): permite terminar la sesión en cualquier momento y ver los resultados con lo respondido hasta entonces. Las preguntas sin responder cuentan como falladas y aparecen como «Sin responder» en la revisión.
  - Aciertos, fallos, porcentaje, nota orientativa sobre 10, aprobado/suspenso, desglose por tema, duración y fecha.
  - Listado de **preguntas falladas** y de **todas las soluciones**, con explicación.
  - Repetición de falladas o de la sesión completa, pasando de nuevo por el selector.
- **Guía de consulta**
  - **Los 10 módulos ERP** del Tema 2 (SD, SCM, WMS, MP, GA/FA, CRM, PMO, HRM, TMS y BI): funciones, beneficios, diapositiva de origen y cuándo priorizarlos.
  - Taxonomía de módulos **transaccionales vs analíticos** e interconexión entre módulos.
  - **Tipos de ERP-CRM**: por adaptabilidad (horizontal/vertical), distribución (on-premise/cloud), instalación (monolítica/cliente-servidor/nube) y licencia (propietaria, código abierto, SaaS, freemium, perpetua).
  - **Escenarios de decisión**, criterios de selección, comparativa de soluciones de referencia (SAP, Dynamics 365, Oracle, Odoo, Salesforce, HubSpot, Zoho, SuiteCRM) y ERP vs CRM.
- **Interfaz**
  - Diseño adaptable a móvil, tableta y escritorio.
  - Modo claro y modo oscuro persistentes.
  - Progreso, contador de pregunta, atajos de teclado (1–4 / A–D, Enter, flechas) y guardado del último resultado en `localStorage`.

## Estructura

```text
erp-crm-quiz/
├── index.html
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
└── js/
    ├── questions-t1.js
    ├── questions-t2.js
    ├── questions.js
    ├── topics.js
    └── app.js
```

- `questions-t*.js` contienen las 86 preguntas (una por diapositiva evaluable).
- `topics.js` define los 12 bloques temáticos y el resumen de una línea de cada diapositiva que se muestra en el selector.
- `questions.js` combina y expone las preguntas; `app.js` contiene la lógica de la aplicación.

No requiere compilación ni dependencias: puede abrirse directamente o servirse como sitio estático.

## Uso local

```bash
cd erp-crm-quiz
python -m http.server 4173
```

Abrir `http://127.0.0.1:4173/`.

## Publicación

El sitio está publicado con **GitHub Pages** en:

**https://lorddarkness767.github.io/erp-crm-quiz/**

## Notas

- Las preguntas y la guía se basan en el contenido de las dos presentaciones del curso; las explicaciones y recomendaciones «cuándo elegirlo» se complementan con conocimiento general de ERP-CRM.
- En el Tema 2, **MP** aparece como *Manufacturing Process* (no *Master Production / Materials Planning*); la guía recoge ese matiz.
- Se excluyen portadas, índices, separadores y diapositivas sin contenido evaluable.
- Las preguntas son material de estudio no oficial y pueden contener erratas; se recomienda contrastar con los apuntes y las diapositivas originales.
