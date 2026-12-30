// Findings of every audit of the project, in one place. Shown by
// audit/index.html (open it directly in a browser) and updated by the /audit
// and /test-audit commands. Field names and enum values are fixed; the text of
// every title, summary and section is written in Spanish. After editing:
// `pnpm exec prettier --write audit/`, then open the page to check it loads.
//
// audits[]: one entry per audit run, oldest first.
//   id       unique slug, e.g. 'audit-2026-11-20', 'audit-pr172' or
//            'test-audit-2026-11-20'
//   title    short name shown in the filter and the detail view
//   date     YYYY-MM-DD
//   doc      optional: link to a separate report
//   summary  optional: short HTML with the summary and key measurements
//            (<p>, <ul>, <table> inside <div class="table-wrap">, <code>)
//
// findings[]: one entry per finding. An ID exists once: when a later audit
// returns to it, the entry is updated, never duplicated.
//   code      unique ID, never reused (prefixes in each command)
//   title     one line, plain text
//   sev       'crit' | 'mejora' | 'optim'
//   cat       lowercase area: seguridad, errores, renders, react, jotai,
//             contrato, rendimiento, bundle, a11y, agentes, duplicado,
//             código muerto, pruebas
//   st        'pendiente' | 'probado' | 'medido' | 'estatico' | 'investigar'
//             | 'sin-estado' | 'corregido' | 'plan'. Anything other than
//             'corregido' or 'plan' counts as open.
//   stLabel   optional: the status in more detail ('Corregido en #180')
//   sevNote   optional: a nuance of the severity
//   audit     id of the audit that found it
//   sections  [{ label, html, audit? }], in this order when they apply:
//             Dónde, Qué pasa, Riesgo, Prueba, Evidencia, Mutaciones, Costo,
//             Propuesta, Corrección, Plan de corrección. The html is short
//             and escaped (<code>, <p>, <ul>, <b>, <a>). A section added by a
//             later audit carries `audit` with that run's id.
window.AUDIT = {
  audits: [
    {
      id: 'test-audit-2026-11-19',
      title: 'Auditoría de pruebas',
      date: '2026-11-19',
      summary:
        '<p>Primera auditoría de la suite, sobre <code>main</code> en <code>3e06819</code>. La suite está sana en lo estático: ningún caso sin aserción, ningún <code>waitForTimeout</code>, <code>networkidle</code>, <code>describe.serial</code> ni <code>beforeAll</code>, y los <code>if</code> alrededor de un <code>expect</code> son narrowing de tipos después de una aserción incondicional. Las unitarias son baratas y no dependen del orden. El costo y el riesgo están en las e2e.</p>' +
        '<p><b>8 hallazgos: 1 crítico, 5 mejoras y 2 optimizaciones, una de ellas para investigar.</b> Lo crítico es un hueco: la segunda capa de la guarda contra el prototipo en <code>extract.ts</code> se puede romper sin que falle ninguna prueba (HUE-01). Lo que más tiempo ahorra es correr las e2e de CI con más de un worker (OPT-02) y sobre <code>next start</code> (OPT-03). Los 4 casos que CI reintentó en 3 corridas tienen la misma causa: un clic en Submit antes de que el editor lea la definición inyectada (FLK-01), que los reintentos esconden (GUA-01).</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Suite</th><th>Casos</th><th>Tiempo</th><th>Condiciones</th></tr></thead><tbody>' +
        '<tr><td>Unitarias (Vitest)</td><td>1257 en 67 archivos</td><td>2,4 a 3,4 s</td><td>local, 3 corridas; el caso más lento tarda 79 ms</td></tr>' +
        '<tr><td>Unitarias en orden aleatorio</td><td>1257</td><td>sin fallos</td><td>semillas 1, 9, 42, 777, 2026 y 31337</td></tr>' +
        '<tr><td>E2E en CI, suma de las pruebas</td><td>2250 caso-navegador</td><td>Chromium 653 a 814 s, Firefox 897 a 1010 s, WebKit 1106 a 1444 s</td><td>reportes blob de 3 corridas de PR del 19/11, 1 worker</td></tr>' +
        '<tr><td>E2E Chromium local, <code>next dev</code></td><td>743</td><td>1 worker 645 y 522 s, 2 workers 268 s, 4 workers 156 s</td><td>11 núcleos, <code>--retries=0</code>, 0 fallos; carga 4,6 a 20 en la primera de 1 worker y 3,8 a 6,3 en la segunda</td></tr>' +
        '<tr><td>E2E Chromium local, <code>next start</code></td><td>743</td><td>1 worker 420 y 412 s, 4 workers 109 s</td><td>mismas condiciones, 0 fallos; carga 2,5 a 8,4</td></tr>' +
        '</tbody></table></div>' +
        '<div class="table-wrap"><table><thead><tr><th>Job de CI</th><th>Mediana</th><th>Rango</th></tr></thead><tbody>' +
        '<tr><td>Veredicto completo (del primer job al último)</td><td>838 s</td><td>759 a 953 s</td></tr>' +
        '<tr><td>e2e-test webkit 2/2 (camino crítico)</td><td>713 s</td><td>584 a 865 s</td></tr>' +
        '<tr><td>e2e-test webkit 1/2</td><td>603 s</td><td>537 a 747 s</td></tr>' +
        '<tr><td>e2e-test firefox 2/2 y 1/2</td><td>677 y 577 s</td><td>536 a 767 y 470 a 596 s</td></tr>' +
        '<tr><td>e2e-test chromium 2/2 y 1/2</td><td>509 y 431 s</td><td>447 a 527 y 377 a 450 s</td></tr>' +
        '<tr><td>render-budget, bundle-size, lint, build, unit-test, e2e-report</td><td>77, 53, 47, 43, 33 y 33 s</td><td></td></tr>' +
        '</tbody></table></div>' +
        '<p class="muted">8 corridas exitosas de <code>build-and-test.yml</code> entre el 18 y el 19/11 (<code>gh run view --json jobs</code>). En los jobs e2e, la corrida de pruebas es casi todo: instalar y construir otra vez tarda menos de 5 s cada uno gracias a la caché de turbo, y el contenedor de Playwright 23 s. Las mutaciones se aplicaron sobre el código fuente, con la librería reconstruida y el servidor reiniciado antes de cada corrida e2e, y se revirtieron (<code>git status</code> limpio).</p>' +
        '<p>Quedó fuera: la matriz completa de funcionalidad por nivel y el mapa de cobertura (INV-01), y las e2e de Firefox y WebKit con varios workers.</p>',
    },
    {
      id: 'audit-2026-11-19',
      title: 'Auditoría de la librería',
      date: '2026-11-19',
      summary:
        '<p>Primera auditoría de la librería, sobre <code>main</code> en <code>3e06819</code>. Rendimiento y renders están dentro de sus presupuestos; lo que aparece está en cómo se arman textos y URLs con valores que vienen de afuera, en dos checks que nadie corre, y en el banco de pruebas.</p>' +
        '<p><b>7 hallazgos: 4 mejoras y 3 optimizaciones.</b> Lo más urgente es que un valor interpolado en una descripción se lee como enlace markdown (SEC-01) y que un valor entra sin codificar en la URL de un origen remoto (BUG-01). Cada uno tiene una prueba marcada como fallo esperado, que pasa a rojo el día que se corrija. Sin regresiones: es la primera corrida.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Medición</th><th>Resultado</th><th>Condiciones</th></tr></thead><tbody>' +
        '<tr><td>Bundle: total de todos los archivos</td><td>390,5 de 400 kB</td><td rowspan="3">el cálculo del job <code>bundle-size</code>, después de <code>pnpm build</code>; todo lo externo es peer</td></tr>' +
        '<tr><td>Bundle: camino principal, esm, gzip</td><td>31,1 de 33 kB</td></tr>' +
        '<tr><td>Bundle: chunk de agent tools, gzip</td><td>12,3 de 14 kB</td></tr>' +
        '<tr><td>Presupuestos de renders (<code>@render</code>)</td><td>13 de 13 pasan</td><td>producción con sondas (<code>benchmark:probes --strict</code>, 12 aplicadas), Chromium</td></tr>' +
        '<tr><td>Agregar una fila a una lista de 5 o 20 filas</td><td>2 renders de campo, 2 esquemas, 1 fila</td><td>igual en <code>/</code> y <code>/reactive</code>, 3 corridas idénticas</td></tr>' +
        '<tr><td>Quitar la primera fila de N</td><td>0 renders de campo; N filas y 2N efectos en <code>/</code>, 4N en <code>/reactive</code></td><td>lineal por el renombre posicional de las filas que se corren; queda como línea base</td></tr>' +
        '<tr><td><code>pnpm benchmark</code></td><td>6 casos, el más lento <code>resolveRefs</code> con 20 <code>$ref</code>: 0,0095 ms</td><td>mitata, local, carga 5</td></tr>' +
        '</tbody></table></div>' +
        '<p>Pruebas agregadas, todas como fallo esperado: <code>tests/e2e/description-value-link.spec.ts</code> (SEC-01), <code>tests/unit/source-event.spec.ts</code> (BUG-01), <code>tests/unit/path.spec.ts</code> (BUG-02) y <code>tests/e2e/select-aria-invalid.spec.ts</code> (U-01). Cada una se corrió sin la marca para ver que falla por la razón que dice, y las e2e con la marca en los tres navegadores, 3 veces.</p>' +
        '<p>Quedó fuera o a medias: la revisión de React 19 y Jotai más allá de los presupuestos, la entrada de servidor y la hidratación, las agent tools frente a <code>docs/agents/tools.md</code>, y la verificación de cada afirmación de <code>docs/</code>. La guarda de <code>extract.ts</code> sin prueba está en HUE-01, de la auditoría de pruebas.</p>',
    },
    {
      id: 'test-audit-2026-11-19-matriz',
      title: 'Auditoría de pruebas: matriz y cobertura',
      date: '2026-11-19',
      summary:
        '<p>Segunda corrida de la auditoría de pruebas, sobre <code>main</code> en <code>5b26630</code>, para cerrar INV-01: la matriz de funcionalidad por nivel, el mapa de cobertura de las unitarias y una muestra de afirmaciones de <code>docs/</code> cruzadas con las pruebas. Se agregó <code>@vitest/coverage-v8</code> 5.1.0 como devDependency, con aprobación.</p>' +
        '<p><b>4 hallazgos nuevos: 3 críticos (huecos probados) y 1 para investigar.</b> Lo que ninguna prueba protege: las aserciones <code>min</code>, <code>max</code>, <code>minItems</code> y <code>maxItems</code> de <code>rules</code> y las formas arreglo y <code>any</code> de su <code>when</code> (HUE-02); lo que hace un campo cuando su origen remoto responde con un error (HUE-03); y el operador <code>contains</code> (HUE-04). Cada uno es una mutación que pasan las 1282 unitarias y las 762 e2e de Chromium. Dos afirmaciones de <code>docs/</code> sin prueba que no se pudieron mutar quedan en INV-02.</p>' +
        '<h4>Mapa de cobertura (unitarias)</h4>' +
        '<div class="table-wrap"><table><thead><tr><th>Zona</th><th>Líneas</th><th>Ramas</th><th>Nota</th></tr></thead><tbody>' +
        '<tr><td>Todo <code>luna-core/src</code> y <code>luna-react/src</code></td><td>61,6 %</td><td>63,3 %</td><td>la parte React se prueba en e2e, no en unitarias</td></tr>' +
        '<tr><td><code>luna-core/src</code> (33 archivos)</td><td>94,8 % (1861 de 1963)</td><td>89,3 % (1555 de 1741)</td><td></td></tr>' +
        '<tr><td><code>luna-react/src/client/lib</code> (13)</td><td>67,1 % (635 de 946)</td><td>67,1 % (561 de 836)</td><td><code>agent-host.ts</code> (236 líneas) y <code>model-context.ts</code> en 0 %</td></tr>' +
        '<tr><td><code>luna-react/src/client/hook</code> (20)</td><td>0 % (645 líneas)</td><td>0 %</td><td>solo e2e</td></tr>' +
        '<tr><td>componentes de <code>luna-react</code> y <code>server/</code></td><td>2 a 3 %</td><td>0 a 1 %</td><td>solo e2e</td></tr>' +
        '<tr><td><code>luna-react/src/config</code></td><td>100 %</td><td>100 %</td><td></td></tr>' +
        '</tbody></table></div>' +
        '<div class="table-wrap"><table><thead><tr><th>Archivo con cobertura baja o rama de error sin recorrer</th><th>Líneas</th><th>Ramas</th><th>Qué falta y qué se hizo</th></tr></thead><tbody>' +
        '<tr><td><code>luna-core/src/util/schema.ts</code></td><td>93,7 %</td><td>87,2 %</td><td><code>runAssert</code> <code>:1204-1210</code> (<code>minItems</code>, <code>maxItems</code>, <code>min</code>, <code>max</code>), <code>whenHolds</code> <code>:1185</code> y <code>:1194</code>, <code>sizeOf</code>: HUE-02</td></tr>' +
        '<tr><td><code>luna-core/src/fetcher.ts</code></td><td>97,1 %</td><td>90,6 %</td><td>el <code>throw response</code> de una respuesta no 2xx (<code>:41</code>): HUE-03</td></tr>' +
        '<tr><td><code>luna-core/src/util/operator.ts</code></td><td>80 %</td><td>80,6 %</td><td><code>contains</code> <code>:90-98</code> sin ejecutar: HUE-04; <code>truthy</code> con arreglo <code>:116</code></td></tr>' +
        '<tr><td><code>luna-core/src/util/list.ts</code></td><td>88,6 %</td><td>60 %</td><td><code>isMultiFieldList</code> <code>:70-73</code> y <code>getLabel</code> <code>:85</code>; las e2e de listas recorren ambos</td></tr>' +
        '<tr><td><code>luna-core/src/util/logger.ts</code></td><td>81,8 %</td><td>57,1 %</td><td>el filtro por nivel <code>:13-14</code>; no es crítico</td></tr>' +
        '<tr><td><code>luna-core/src/helper/input.ts</code></td><td>83,3 %</td><td>78,1 %</td><td>ramas de presentación (<code>:520-543</code>, <code>:608-613</code>); las e2e de campos las recorren</td></tr>' +
        '<tr><td><code>luna-core/src/util/attributes.ts</code>, <code>format.ts</code></td><td>81,3 y 93,1 %</td><td>84,6 y 83,5 %</td><td>ramas de formato y atributos opcionales; no son críticas</td></tr>' +
        '<tr><td><code>client/lib/compose-list-value.ts</code></td><td>55,6 %</td><td>53,8 %</td><td><code>readLeaf</code> nunca recibe una lista anidada montada. Control M8: la unitaria no la atrapa, pero sí 4 e2e (<code>list-nested-outer-clobber</code> y <code>agent-tools</code>). Cubierto arriba, no es hueco</td></tr>' +
        '<tr><td><code>client/lib/host-value-store.ts</code>, <code>source-store.ts</code></td><td>30 y 55,6 %</td><td>0 %</td><td>átomos que solo montan las e2e</td></tr>' +
        '<tr><td><code>client/lib/agent-tools.ts</code></td><td>93,2 %</td><td>87 %</td><td>ramas de error de herramientas; la e2e <code>agent-tools</code> recorre el camino feliz</td></tr>' +
        '</tbody></table></div>' +
        '<h4>Matriz de funcionalidad por nivel</h4>' +
        '<div class="table-wrap"><table><thead><tr><th>Funcionalidad</th><th>Unitarias (<code>tests/unit/</code>)</th><th>E2E (<code>tests/e2e/</code>)</th><th>Hueco</th></tr></thead><tbody>' +
        '<tr><td>input</td><td>is-input, schema, schema-number, helper/input, attributes</td><td>input, input-group, empty-value, transform, default-value</td><td></td></tr>' +
        '<tr><td>select</td><td>input-selectable, schema, translate-options</td><td>select, select-default-value-skip, select-double-selection-bug, select-aria-invalid, option-not-offered</td><td></td></tr>' +
        '<tr><td>chips</td><td>input-selectable, schema, helper/preview-options</td><td>chips, chips-single, chips-days, chips-days-single, chips-mapped, chips-double-selection-bug</td><td></td></tr>' +
        '<tr><td>radio</td><td>input-selectable, schema, declarative-validation</td><td>radio, options-written</td><td></td></tr>' +
        '<tr><td>checkbox</td><td>schema, helper/input</td><td>checkbox, failed-submit</td><td></td></tr>' +
        '<tr><td>date</td><td>display-date, to-native-date, get-date-format, get-month, get-year, get-week-days, operator-date-comparisons</td><td>date-picker, date-initial-value, date-submission-default, -dd-mm-yyyy, -mm-dd-yyyy</td><td></td></tr>' +
        '<tr><td>time</td><td>to-native-time, from-native-time, get-time-format</td><td>time-rendering, time-submission, time-initial-value</td><td></td></tr>' +
        '<tr><td>time zone</td><td>get-timezones, format</td><td>timezone, locale-selectors</td><td></td></tr>' +
        '<tr><td>listas: agregar</td><td>list, list-guard, store-helper</td><td>list, list-add-button, list-multifield, list-column</td><td></td></tr>' +
        '<tr><td>listas: quitar</td><td>store-helper, compose-list-value</td><td>list-remove-ghost-item, -nonlast-hydrated, -nonlast-typed, -required-clobber, list-collapsible-removal</td><td></td></tr>' +
        '<tr><td>listas: colapsar</td><td><b>ninguna</b></td><td>list-collapsible, -clickable, -preview, list-collapsed-*, collapsed-submit</td><td>solo e2e; es presentación, no hueco</td></tr>' +
        '<tr><td>listas: anidar</td><td>compose-list-value (sin lista anidada montada)</td><td>list-nested-change-propagation, -hydration, -keep-value, -outer-clobber, -state-event</td><td>cubierto en e2e (control M8)</td></tr>' +
        '<tr><td>listas: conservar valores</td><td>compose-list-value, with-declared-fields</td><td>list-collapsed-value-preservation, list-nested-keep-value, hidden-clear</td><td></td></tr>' +
        '<tr><td>visibilidad y <code>state</code></td><td>condition, state-event</td><td>visibility, recursive-visibility, state, state-chained-reveal, state-value-cleanup, list-visibility, hidden-clear</td><td></td></tr>' +
        '<tr><td>eventos de valor</td><td>value-event, proxy-event</td><td>event, value-event-autofill, list-value-event, list-value-event-typed, initial-value-events</td><td></td></tr>' +
        '<tr><td>operadores</td><td>operator-eq, -neq, -in, -nin, -gt, -gte, -lt, -lte, -empty, -date-comparisons, -map</td><td>a través de eventos y validación</td><td><b>HUE-04</b>: <code>contains</code> sin prueba</td></tr>' +
        '<tr><td>validación declarativa</td><td>declarative-validation, schema</td><td>declarative-validation</td><td><b>HUE-02</b>: <code>rules</code> con <code>min</code>, <code>max</code>, <code>minItems</code>, <code>maxItems</code> y <code>when</code> arreglo o <code>any</code></td></tr>' +
        '<tr><td>validación custom</td><td>schema, build-form-schema</td><td>custom-validation</td><td></td></tr>' +
        '<tr><td>valores iniciales</td><td>resolve-value, schema, value-event</td><td>initial-value, initial-value-list, -events, -chips-*, -nested-state-event, default-value</td><td></td></tr>' +
        '<tr><td>submit</td><td>build-form-schema, schema-absent-values</td><td>form-action, readonly-submit</td><td></td></tr>' +
        '<tr><td>submit fallido</td><td><b>ninguna</b></td><td>failed-submit, failed-submit-focus, collapsed-submit</td><td>solo e2e; es el flujo de React</td></tr>' +
        '<tr><td>origen remoto: camino feliz</td><td>fetcher, source, source-event, url</td><td>select (fetch source), event, options-written, translation-options</td><td></td></tr>' +
        '<tr><td>origen remoto: error de red o no 2xx</td><td><b>ninguna</b></td><td><b>ninguna</b></td><td><b>HUE-03</b></td></tr>' +
        '<tr><td>origen remoto: respuesta inválida</td><td>extract (<code>getArray</code> sin arreglo)</td><td><b>ninguna</b></td><td>parte de HUE-03</td></tr>' +
        '<tr><td>traducción</td><td>translate, translate-options</td><td>translation, translation-options, label-locale</td><td></td></tr>' +
        '<tr><td>entrada de servidor</td><td><b>ninguna</b></td><td>server-entry</td><td>solo e2e</td></tr>' +
        '<tr><td>agent tools</td><td>agent-tools, tool-schema</td><td>agent-tools, authoring-tools</td><td><code>agent-host.ts</code> solo e2e</td></tr>' +
        '</tbody></table></div>' +
        '<h4>Muestra de afirmaciones de <code>docs/</code></h4>' +
        '<div class="table-wrap"><table><thead><tr><th>Afirmación</th><th>Página</th><th>Prueba</th></tr></thead><tbody>' +
        '<tr><td>Las aserciones <code>minItems</code>, <code>maxItems</code>, <code>min</code> y <code>max</code> de <code>rules</code></td><td><code>validation/overview.md</code></td><td><b>ninguna</b> (HUE-02)</td></tr>' +
        '<tr><td>Un <code>when</code> arreglo es AND; <code>any</code> pide al menos una</td><td><code>validation/overview.md</code></td><td><b>ninguna</b> (HUE-02)</td></tr>' +
        '<tr><td>El operador <code>contains</code></td><td><code>validation/overview.md</code></td><td><b>ninguna</b> (HUE-04)</td></tr>' +
        '<tr><td>Una respuesta no 2xx se registra y el campo muestra una lista vacía</td><td><code>fields/data-source.md</code></td><td><b>ninguna</b> (HUE-03)</td></tr>' +
        '<tr><td>Una URL bloqueada por <code>remotePatterns</code> se registra; las relativas siempre pasan</td><td><code>fields/data-source.md</code></td><td>url, event (<code>:420</code>)</td></tr>' +
        '<tr><td>Una URL con <code>null</code> o <code>undefined</code> se rechaza antes del pedido</td><td><code>fields/data-source.md</code></td><td>fetcher</td></tr>' +
        '<tr><td>Una fila colapsada conserva sus valores, valida, se envía y se abre si falla</td><td><code>fields/list.md</code></td><td>collapsed-submit</td></tr>' +
        '<tr><td><code>keepValue</code> en una lista deja los valores de sus filas</td><td><code>fields/list.md</code></td><td>hidden-clear</td></tr>' +
        '<tr><td>Dos campos con el mismo origen comparten un pedido</td><td><code>fields/data-source.md</code></td><td><b>ninguna</b> (INV-02)</td></tr>' +
        '<tr><td>Un <code>select</code> deshabilitado con origen remoto muestra su valor objeto como única opción</td><td><code>fields/data-source.md</code></td><td><b>ninguna</b>; <code>select.spec.ts:127</code> solo cubre un origen arreglo (INV-02)</td></tr>' +
        '</tbody></table></div>' +
        '<h4>Mutaciones</h4>' +
        '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Unitarias (1282)</th><th>E2E Chromium (762)</th><th>Hallazgo</th></tr></thead><tbody>' +
        '<tr><td>M1 a M6 en <code>schema.ts</code> (<code>runAssert</code> y <code>whenHolds</code>)</td><td>pasan, una por una</td><td rowspan="2">pasan las 762 con M1 a M7 juntas (2,8 min)</td><td>HUE-02</td></tr>' +
        '<tr><td>M7 <code>fetcher.ts:37</code> <code>if (request.ok)</code> → <code>if (true)</code></td><td>pasa</td><td>HUE-03</td></tr>' +
        '<tr><td>M8 <code>compose-list-value.ts:75</code> <code>if (nested)</code> → <code>if (nested &amp;&amp; false)</code> (control)</td><td>pasa</td><td>fallan 4</td><td>no es hueco</td></tr>' +
        '<tr><td>M9 <code>operator.ts:90</code> <code>contains</code> siempre <code>false</code></td><td>pasa</td><td>pasa (las 762, 3,1 min)</td><td>HUE-04</td></tr>' +
        '</tbody></table></div>' +
        '<p class="muted">Cobertura: <code>pnpm vitest run --coverage --coverage.include=packages/luna-core/src/** --coverage.include=packages/luna-react/src/**</code>, reportes <code>json-summary</code>, <code>json</code> y <code>text</code>, 1282 casos en 3,35 s. E2E: <code>next dev</code> propio en el puerto 3217, Chromium, 4 workers, <code>--retries=0</code>, carga 8 a 11 en 11 núcleos. Cada mutación de la librería se aplicó al código fuente, con <code>pnpm build</code>, verificación de que el bundle de <code>dist</code> la contenía y reinicio del servidor; se revirtió y se reconstruyó (<code>git status</code> limpio en <code>packages/</code>).</p>',
    },
    {
      id: 'audit-2026-11-22',
      title: 'Segunda auditoría de la librería',
      date: '2026-11-22',
      summary:
        '<p>Segunda auditoría de la librería, sobre <code>main</code> en <code>f499fd3</code>, 38 PR después de la primera (<code>3e06819</code>). Los 20 hallazgos de las dos auditorías anteriores están corregidos y no queda ninguna prueba marcada como fallo esperado. Todo lo que se corrió pasa: no hay regresiones.</p>' +
        '<p><b>1 hallazgo nuevo, una mejora:</b> un valor que es exactamente <code>..</code> o <code>.</code> sale de su segmento en la URL de un origen remoto, porque <code>encodeURIComponent</code> no los codifica (BUG-04). Es lo que quedó abierto de la corrección de BUG-01, y contradice lo que promete <code>docs/fields/data-source.md</code>. Tiene su prueba marcada como fallo esperado.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Medición</th><th>Resultado</th><th>Condiciones</th></tr></thead><tbody>' +
        '<tr><td>Unitarias</td><td>1332 en 72 archivos, todas pasan</td><td>Vitest, local</td></tr>' +
        '<tr><td>E2E Chromium sobre <code>next dev</code></td><td>775 de 775, 158 s</td><td rowspan="2"><code>CI=1</code>, 4 workers, <code>--retries=0</code>, servidores propios en 3100 y 3300; carga 2,8 al empezar y 9,8 al terminar, en 11 núcleos</td></tr>' +
        '<tr><td>E2E Firefox y WebKit sobre <code>next start</code></td><td>1548 de 1548, 314 s, 0 <code>flaky</code></td></tr>' +
        '<tr><td>Presupuestos de renders (<code>@render</code>)</td><td>13 de 13 pasan</td><td>producción con sondas (<code>benchmark:probes --strict</code>, 12 aplicadas), Chromium</td></tr>' +
        '<tr><td>Bundle: total de todos los archivos</td><td>404,0 de 420 kB (antes 390,5)</td><td rowspan="3">el cálculo del job <code>bundle-size</code>, después de <code>pnpm build --force</code></td></tr>' +
        '<tr><td>Bundle: camino principal, esm, gzip</td><td>31,9 de 33 kB (antes 31,1)</td></tr>' +
        '<tr><td>Bundle: chunk de agent tools, gzip</td><td>12,6 de 14 kB (antes 12,3)</td></tr>' +
        '<tr><td><code>pnpm benchmark</code></td><td>6 casos; el más lento, <code>resolveRefs</code> con 20 <code>$ref</code>: 0,0086 ms (antes 0,0095)</td><td>mitata, local, carga 6,6</td></tr>' +
        '<tr><td><code>pnpm knip</code> y <code>pnpm prettier:check</code></td><td>sin avisos</td><td>después de <code>pnpm build</code></td></tr>' +
        '</tbody></table></div>' +
        '<p>Además de repetir todo lo anterior, se revisó el código que entró desde la primera auditoría: <code>interpolateUrl</code> y <code>formatTemplate</code> (las correcciones de BUG-01 y SEC-01), <code>checkDefinition</code>, <code>use-form-action.ts</code> y, con <code>buildToolSchema</code>, lo que <code>docs/agents/tools.md</code> dice de los textos que lee un agente: el título se corta en 200 caracteres, la descripción del autor en 500, y <code>input/password</code> queda fuera del esquema. Ningún componente vuelve a leer markdown después de interpolar: la descripción de una columna se interpola y pasa por <code>formatTemplate</code>, y los títulos de sección y de lista no se interpolan.</p>' +
        '<p>Quedó fuera: las agent tools por WebMCP en un navegador, la entrada de servidor y la hidratación, y el resto de las afirmaciones de <code>docs/</code>. Los <code>new RegExp</code> que arma la librería compilan el <code>pattern</code> del autor, que la documentación presenta como código del autor.</p>',
    },
    {
      id: 'audit-2026-11-26',
      title: 'Auditoría de la rama de agent tools',
      date: '2026-11-26',
      summary:
        '<p>Tercera auditoría de la librería, sobre la rama local <code>claude/agent-tools-integration</code> en <code>1122714</code>, 33 commits sobre <code>main</code> (<code>db43c0b</code>) antes de abrir su PR. La rama cambia sobre todo las agent tools: <code>tool-schema.ts</code>, <code>agent-tools.ts</code>, <code>agent-host.ts</code>, los nombres de las filas por posición, <code>agent.target</code>, <code>advanced.agent</code> como booleano u objeto y <code>data-field-name</code>. Los 20 hallazgos corregidos de las auditorías anteriores siguen corregidos y no había pruebas marcadas como fallo esperado: no hay regresiones. Sigue abierto OPT-02, de la auditoría de pruebas, sin cambios (<code>workers: 1</code> en CI).</p>' +
        '<p><b>2 hallazgos nuevos: 1 crítico y 1 mejora, los dos traídos por la rama y con su prueba marcada como fallo esperado.</b> Un <code>_fill</code> o un <code>_submit</code> que espera la aprobación de una persona comprueba el item antes de preguntar y no después: si la persona abre otro item mientras tanto, se escriben o se envían en él los valores pensados para el primero, y la respuesta dice que fue el primero (AG-01). Y un nombre de campo que empieza por un miembro heredado (<code>toString.1</code>) tumba la página al enviar, porque el envío pasa ahora cada nombre por <code>translateRows</code>, que lee el registro de listas montadas sin mirar si la propiedad es propia (SEC-02).</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Medición</th><th>Resultado</th><th>Condiciones</th></tr></thead><tbody>' +
        '<tr><td>Unitarias</td><td>1445 de 1445, más 3 fallos esperados nuevos</td><td>Vitest, local</td></tr>' +
        '<tr><td>E2E Chromium y chromium-webmcp sobre <code>next dev</code></td><td>805 de 805</td><td>servidor propio en 3002, carga 4,6 a 8,3 en 11 núcleos</td></tr>' +
        '<tr><td>E2E Firefox y WebKit sobre <code>next start</code></td><td>1580 de 1580</td><td>servidor propio en 3301</td></tr>' +
        '<tr><td>Presupuestos de renders (<code>@render</code>)</td><td>13 de 13</td><td>producción con sondas (<code>benchmark:probes --strict</code>, 12 aplicadas), Chromium</td></tr>' +
        '<tr><td>Bundle: total de todos los archivos</td><td>428,7 de 450 kB (antes 404,0 de 420)</td><td>el cálculo del job <code>bundle-size</code>, después de <code>pnpm build</code></td></tr>' +
        '<tr><td>Bundle: camino principal, esm, gzip</td><td>32,5 de 50 kB (antes 31,9 de 33)</td><td>el límite subió a 50 kB en esta rama, a pedido</td></tr>' +
        '<tr><td>Bundle: chunk de agent tools, gzip</td><td>15,4 de 25 kB (antes 12,6 de 14)</td><td></td></tr>' +
        '<tr><td><code>pnpm benchmark</code></td><td>el más lento, <code>resolveRefs</code> con 20 <code>$ref</code>: 0,0114 ms (antes 0,0086)</td><td>mitata, una corrida, carga 4,6; la rama no toca <code>resolveRefs</code>, se lee como ruido</td></tr>' +
        '<tr><td><code>pnpm knip</code>, <code>pnpm lint</code>, <code>pnpm typescript</code>, <code>pnpm prettier:check</code></td><td>sin avisos</td><td>después de <code>pnpm build</code></td></tr>' +
        '</tbody></table></div>' +
        '<p>Se revisó el código que entró en la rama: la comprobación de <code>target</code> en <code>queued</code> y su memoria por página en <code>watchChanges</code>, <code>translateRows</code> y sus seis llamadas, <code>data-field-name</code> en el cliente y en el servidor, y la sección «A form that edits one item of several» de <code>docs/agents/tools.md</code>, cuya frase «the item the call acted on» no se cumple con AG-01. Las pruebas de AG-01 corren en los tres navegadores sobre <code>next dev</code>.</p>' +
        '<p>Quedó fuera: el resto de las afirmaciones nuevas de <code>docs/agents/tools.md</code> (417 líneas cambiadas), que las sesiones de cada cambio corrieron antes de escribirlas; la accesibilidad, que la rama no toca salvo la región viva de las marcas, ya existente; y la comparación de <code>pnpm benchmark</code> con <code>main</code> en la misma máquina.</p>',
    },
    {
      id: 'audit-pr224',
      title: 'Auditoría de la lista que sigue al host',
      date: '2026-12-17',
      summary:
        '<p>Medición del costo del PR #224 (la lista sigue cuántas filas le pasa un host controlado), sobre compilaciones de producción con sondas de <code>main</code> (<code>ef2adfd</code>) y de la rama, en Chromium. Los 16 presupuestos de <code>@render</code> dan los mismos conteos en las dos. Con un host que guarda las filas como arreglo (<code>nested</code> y <code>declared</code>, 20 filas, plana y anidada), cada tecla en una fila dibuja la lista una vez y ninguna fila, campo ni esquema, igual en las dos; el tiempo por tecla es de 0,3 a 0,6 ms en las dos.</p>' +
        '<p><b>1 hallazgo, de <code>main</code> y no del PR:</b> la lista se dibuja con cada tecla aunque solo usa al montarse el valor que recibe (R-LH1).</p>',
    },
    {
      id: 'analisis-teclas-2026-12-18',
      title: 'Análisis del costo de una tecla según el tamaño del formulario',
      date: '2026-12-18',
      summary:
        '<p>Por qué una tecla en un formulario con un host controlado cuesta más cuantas más filas tiene una lista, aunque ni la lista ni sus filas se dibujen. Medido en <code>/reactive</code> con <code>plainAndList</code>, escribiendo en el campo de fuera de la lista: producción con sondas, Chromium, tiempo ocupado del hilo en tres saltos de tarea, mediana de 60 teclas, 3 corridas por variante en dos pasadas de orden inverso, carga 4,3–5,3.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Mediana por tecla (p90)</th><th>30 filas</th><th>200 filas</th><th>1000 filas</th></tr></thead><tbody><tr><td><code>main</code></td><td>0,3–0,4 ms (0,4–0,6)</td><td>1,1–1,2 ms (2,0–2,4)</td><td>7,3–8,8 ms (9,7–11,5)</td></tr><tr><td>Con la lista en <code>memo</code> (R-LH1, #230)</td><td>0,3 ms (0,4)</td><td>0,9–1,0 ms (1,8–1,9)</td><td>6,0–7,4 ms (9,2–10,5)</td></tr><tr><td>Con esta corrección</td><td>0,3 ms (0,4)</td><td>0,7–0,9 ms (1,2–1,5)</td><td>3,0–3,5 ms (5,9–6,7)</td></tr><tr><td>Con las dos</td><td>0,3 ms (0,3–0,4)</td><td>0,6–1,0 ms (0,7–1,2)</td><td>2,2–3,0 ms (5,5–6,4)</td></tr></tbody></table></div>' +
        '<p><b>1 hallazgo:</b> cada campo derivaba su entrada en el registro del host del registro entero, y cada escritura del host las recalculaba todas (R-HE1). El perfil de CPU con la corrección muestra el mismo patrón en el almacén de valores del formulario, que queda para el análisis de Jotai.</p>',
    },
    {
      id: 'audit-2026-12-18-stack',
      title:
        'Auditoría de los cambios que esperan PR (cause, BUG-05, desmontes y FLK-02)',
      date: '2026-12-18',
      summary:
        '<p>Auditoría de lo que todavía no tiene PR, sobre el árbol que queda al integrarlo todo: <code>claude/keep-stored-empty-target</code> (<code>551ae0e</code>, con <code>9a33fd4</code>, <code>6fca02a</code> y <code>d68869a</code> debajo) con <code>claude/flk-editor-text</code> (<code>150f4b5</code>) fusionada, comparado con <code>main</code> (<code>eedd50c</code>). La librería cambia 14 archivos (+563 −188). Las ramas chocan en <code>audit/findings.js</code> al fusionarse, porque las dos agregan una auditoría y un hallazgo en el mismo lugar: se resuelve conservando los dos lados.</p>' +
        '<div class="table-wrap"><table><thead><tr><th>Qué</th><th>Resultado</th><th>Condiciones</th></tr></thead><tbody>' +
        '<tr><td>Suite e2e completa</td><td>2538 de 2538 (842 Chromium, 1682 Firefox y WebKit, 14 WebMCP)</td><td>Chromium y WebMCP sobre <code>next dev</code>, Firefox y WebKit sobre <code>next start</code>, como CI; <code>--workers=4 --retries=0</code>; carga de 2,7 a 9,3</td></tr>' +
        '<tr><td>Presupuestos <code>@render</code></td><td>16 de 16, sin cambios</td><td>producción con sondas (<code>--strict</code>), Chromium, 1 worker</td></tr>' +
        '<tr><td>Renders de reglas, por interacción</td><td>iguales a <code>main</code>; solo <code>lookup</code> baja de 12 a 11 al asignar tres filas</td><td>regla <code>value</code> al escribir, regla <code>state</code> que oculta y muestra, regla que asigna 3 filas, fila agregada a mano; 20 campos más; <code>/reactive</code>; 5 corridas por caso, sin variación</td></tr>' +
        '<tr><td>Bundle total</td><td>434,7 → 439,7 kB (+4,95), margen 10,3 kB de 450</td><td>mismo cálculo que el job <code>bundle-size</code></td></tr>' +
        '<tr><td>Camino principal, gzip</td><td>33,5 → 34,4 kB (+0,88), margen 15,6 kB de 50</td><td>ídem</td></tr>' +
        '<tr><td>Herramientas del agente, gzip</td><td>15,5 → 15,6 kB (+0,01), margen 9,4 kB de 25</td><td>ídem</td></tr>' +
        '<tr><td>Átomos de la librería</td><td>14 → 15: <code>ruleCauseAtom</code></td><td>8 <code>atom</code> y 6 <code>createAtomStore</code> en <code>main</code></td></tr>' +
        '<tr><td><code>knip</code></td><td>sin hallazgos</td><td></td></tr>' +
        '</tbody></table></div>' +
        '<p>Se probaron y no se sostienen: que una causa anotada por una regla <code>state</code> o por una fila agregada a mano etiquete mal una escritura posterior del host (el host recibe <code>host</code> en Chromium y Firefox); que un nombre de campo <code>__proto__</code> toque el prototipo del registro de causas; que la regla pendiente que corre al desmontar se dispare mal en el doble montaje de StrictMode (la suite de Chromium corre en <code>next dev</code>). Las 8 pruebas de <code>value-change-cause.spec.ts</code> que no dependen de que el host escriba pasan igual en <code>/</code>, un host no controlado.</p>' +
        '<p><b>3 hallazgos, ninguno crítico, y 1 punto investigado y descartado:</b> uno de las ramas, la nota del CHANGELOG sobre <code>ValueChange</code> (C-VC1), y dos de <code>main</code> encontrados al probar el host no controlado: las filas que asigna una regla pierden su valor después de la primera (BUG-VC1) y un campo <code>transient</code> se envía vacío (C-VC2). Al corregir BUG-VC1 se investigó si un host que vacía la clave de una fila asignada deja el campo como estaba (INV-VC1): lo causa el host plano de la página de pruebas, no la librería. Sin regresiones: las pruebas de los hallazgos corregidos pasan dentro de la suite completa, y las 5 fallas de Firefox de las corridas anteriores (FLK-02) ya no aparecen.</p>',
    },
    {
      id: 'audit-2026-12-18',
      title: 'Revisión de las reglas que escriben en otro campo',
      date: '2026-12-18',
      summary:
        '<p>Revisión hecha al estudiar qué originó cada cambio que <code>onValueChange</code> informa al host. Con un registro temporal de qué disparó cada escritura, en <code>/reactive</code> (host controlado), se midieron tres cadenas: una regla <code>value</code> que escribe en un campo que nunca tuvo valor, la misma regla sobre un campo que ya lo tuvo, y una regla que asigna filas a una lista cuyas filas tienen reglas propias.</p>' +
        '<p><b>1 hallazgo:</b> las reglas del campo que escribe una regla <code>value</code> corren la primera vez y no las siguientes (BUG-05).</p>',
    },
    {
      id: 'test-audit-2026-12-18-editor',
      title: 'Pruebas que encuentran el texto del editor de código',
      date: '2026-12-18',
      summary:
        '<p>Revisión de las fallas de Firefox que se repetían en las suites completas, sobre compilaciones de producción servidas con <code>next start</code>. En las dos corridas completas de los tres navegadores (<code>--workers=4 --retries=0</code>, 2526 y 2538 casos) fallaron 3 y 5 casos, todos en Firefox, todos de <code>cols.spec.ts</code>, <code>failed-submit-focus.spec.ts</code> y <code>list-duplicate-keys.spec.ts</code>, y todos porque <code>getByText</code> encontraba además el mismo texto en el JSON que muestra el editor Monaco.</p>' +
        '<p><b>1 hallazgo, de <code>main</code>:</b> seis búsquedas por texto chocan con el editor de código cuando este se dibuja antes que la aserción (FLK-02).</p>',
    },
    {
      id: 'analisis-valor-inicial-2026-12-23',
      title: 'Análisis del valor inicial que vuelve al vaciar un campo',
      date: '2026-12-23',
      summary:
        '<p>Por qué un campo con <code>defaultValue</code> vuelve a su valor inicial en cuanto la persona lo vacía, y dónde más vuelve lo que alguien quitó. Encontrado al usar la librería en una pantalla de perfil: el nombre se podía borrar y reaparecía.</p><p><b>De dónde viene.</b> <code>defaultValue</code> nació en <code>572c117</code> (2026-05-20) con 7 casos en <code>default-value.spec.ts</code>, y ninguno vaciaba el campo. El respaldo de <code>getInputValue</code> está para que el campo no se dibuje en blanco antes de que el almacén tenga su valor (PR #71), y no distinguía ese instante de un campo vaciado a propósito. BUG-VC1 corrigió un síntoma en las filas.</p><div class="table-wrap"><table><thead><tr><th>Qué se hace</th><th>0.1.9</th><th>Con la corrección</th></tr></thead><tbody><tr><td>Vaciar un campo con valor inicial</td><td>reaparece y se envía</td><td>queda vacío y se envía vacío</td></tr><tr><td>Quitar la primera de tres filas, el formulario guarda sus valores</td><td>queda la quitada y se va la última</td><td>se va la quitada</td></tr><tr><td>Agregar una fila después de quitar otra, el formulario guarda sus valores</td><td>trae los valores de la quitada</td><td>en blanco, o con su valor inicial</td></tr><tr><td>Escribir después de vaciar, el host guarda el vacío como <code>null</code> o sin clave y responde tarde</td><td>se pierde lo escrito</td><td>se conserva</td></tr><tr><td>Vaciar un campo de una fila y agregar otra, el host guarda <code>null</code></td><td>el valor borrado se informa y reaparece</td><td>sigue vacío</td></tr><tr><td>Ocultar con una regla un campo de una fila y agregar otra</td><td>se informa y reaparece al mostrarlo</td><td>sigue vacío</td></tr><tr><td>Agregar una fila y escribir en ella, el host responde tarde</td><td>se pierde lo escrito</td><td>se conserva</td></tr></tbody></table></div><p>Átomos de módulo: 14, sin cambio. Cada campo tiene uno nuevo, lo que muestra (<code>shownAtom</code>), y cada lista dos: sus filas, que antes eran estado de React (<code>itemsAtom</code>), y las que tiene el host (<code>hostItemsAtom</code>). Se van con el componente. De los 21 presupuestos de dibujado no sube ninguno: la segunda parte deja los mismos números de la primera. Contar todo lo que React dibuja, y no solo lo que ellos vigilan, encontró algo que la segunda sí subía: al quitar una fila se volvía a dibujar la descripción de cada campo de las de abajo, aunque no tuviera ninguna. Está corregido y tiene su presupuesto. Abrir con datos guardados dibuja menos componentes que la primera parte: 549 en vez de 729 con 30 campos, 1.237 en vez de 1.417 con una lista de 20 filas y 1.844 en vez de 2.639 con 15 opciones, casillas y selects. Entrada del cliente en esm con gzip: 35,6 → 36,6 kB con la primera parte y 37,1 con la segunda, de 50. Total de todos los archivos: 445,6 → 450,0 → 452,7 kB; el tope sube de 450 a 480 en un commit aparte.</p><p><b>Segunda parte: el valor que entrega el host.</b> El mismo respaldo escondía otro defecto: el formulario se dibujaba en blanco y tomaba el <code>value</code> un instante después. Al hacer que esté desde el primer dibujado aparecieron otros sitios que leían el valor de apertura demasiado tarde o por demasiado tiempo (BUG-DV7 a BUG-DV14), y dos fallos de quién dice qué: uno de los controles propios y otro de dos reglas que deciden sobre el mismo campo (BUG-DV21 y BUG-DV22).</p><p>Los 19.500 recorridos al azar con que se comprobó la primera parte, con trece clases de host, terminan igual con la segunda. Otros 180 con reglas y deshacer pasan sin fallos, y 126 de ocultar y mostrar listas dentro de filas dan lo mismo en desarrollo y en producción. Comparar las dos partes encontró un fallo que traía la segunda y que ninguna prueba notaba: un campo que una regla dejaba en blanco al cambiar las filas de una lista seguía mostrando lo anterior. Está corregido y tiene la suya.</p><p>En milisegundos, con <code>main</code>, la primera parte y la segunda, en versión de producción y con la mediana de nueve veces por turnos:</p><div class="table-wrap"><table><thead><tr><th>Acción</th><th>main</th><th>Primera parte</th><th>Segunda parte</th></tr></thead><tbody><tr><td>Una tecla en una fila de 300</td><td>5,6</td><td>5,4</td><td>5,4</td></tr><tr><td>Abrir 600 campos</td><td>83,8</td><td>83,4</td><td>84,5</td></tr><tr><td>Abrir una lista de 300 filas</td><td>139</td><td>143</td><td>127</td></tr><tr><td>Agregar una fila a 300</td><td>24</td><td>35</td><td>36</td></tr><tr><td>Quitar la primera de 300</td><td>190</td><td>85</td><td>96</td></tr></tbody></table></div><p><b>Tercera parte: lo que alguien respondió.</b> Se tomaron las dos decisiones que quedaban: un texto vacío que el host guardó abre vacío (C-DV1) y, al abrir, una regla deja lo que alguien respondió (C-DV2). El formulario ya anotaba lo que le dice al host de cada campo; ahora anota también quién lo dio, en el mismo sitio y sin átomos nuevos. Con eso se conserva además lo que la persona cambia mientras cargan las opciones de un select (BUG-DV15), y a un host que no pasa <code>onValueChange</code> ya no se le espera una respuesta (BUG-DV17). Recorrer formularios al azar con un host lento encontró una pérdida que trajo la primera parte, que ninguna prueba notaba y que no se ha publicado (BUG-DV23).</p><p>No sube ningún presupuesto de dibujado, y 16 acciones contadas una por una dibujan lo mismo que con la segunda parte. Los tiempos tampoco cambian: abrir hasta 1.500 campos, escribir, agregar, quitar y ocultar en listas de 100 y 300 filas queda entre −13 % y +7 %, lo que varía una medida de otra. Entrada del cliente en esm con gzip: 37,1 → 37,7 kB, de 50. Total de todos los archivos: 452,7 → 455,8 kB, de 480. De 42 roturas a mano, las pruebas de navegador notan 41, y recorren las 96 condiciones que escribe la rama.</p><p><b>26 hallazgos y 2 decisiones:</b> dieciocho corregidos (BUG-DV1 a BUG-DV13, BUG-DV15, BUG-DV17, BUG-DV23, BUG-DV25 y HUE-05); ocho abiertos que ya estaban en 0.1.9: uno de las herramientas para agentes, encontrado al correr las pruebas con el equipo cargado (AG-02), otro de las fechas de <code>context</code> en una página que dibuja un servidor (BUG-DV14), reglas que se llaman en círculo (BUG-DV18), filas o valores que una regla le da a algo que no está en pantalla (BUG-DV19 y BUG-DV20), un control que repite tarde lo que le escriben (BUG-DV21), dos reglas que deciden a la vez sobre el mismo campo (BUG-DV22) y una regla de apertura que llega tarde (BUG-DV24); y las dos decisiones, tomadas y hechas en la tercera parte (C-DV1 y C-DV2).</p>',
    },
    {
      id: 'analisis-antes-del-codigo-2026-12-26',
      title:
        'Análisis de lo que se hace en un formulario mientras la página termina de cargar',
      date: '2026-12-26',
      summary:
        '<p>Qué pasa con lo que alguien escribe, elige o envía en un formulario que todavía se está abriendo. Salió de una prueba inestable de una aplicación que usa la librería: contestaba con el teclado un formulario recién abierto y a veces los campos llegaban vacíos.</p><p><b>Son dos momentos distintos.</b> Uno dura lo que tarda en llegar el código: un formulario que dibuja un servidor ya se ve y ya se puede llenar, pero nadie lo escucha (BUG-HY1 y BUG-HY2). Le pasa a cualquier persona con una conexión lenta, y a cualquiera que vuelve a la página y encuentra lo que el navegador repuso. El otro dura milésimas: el campo ya está en pantalla y todavía no oye lo que el formulario guarda (BUG-HY3). Solo lo alcanzan teclas más rápidas que las de una persona, como las de una prueba automática.</p><div class="table-wrap"><table><thead><tr><th>Qué se hace</th><th>Antes</th><th>Con la corrección</th></tr></thead><tbody><tr><td>Escribir o elegir antes de que llegue el código, y que el campo muestre un error</td><td>se borra</td><td>se queda</td></tr><tr><td>Lo mismo en un campo del que depende una regla</td><td>la regla no corre</td><td>corre</td></tr><tr><td>Volver a la página, y que el navegador reponga lo que se había escrito</td><td>se ve, y el formulario lo da por vacío</td><td>cuenta como escrito</td></tr><tr><td>Enviar antes de que llegue el código, y que el envío falle</td><td>la lista, la opción y la casilla del navegador vuelven vacías</td><td>no se borra nada</td></tr><tr><td>Varias teclas seguidas justo cuando un campo aparece</td><td>queda la última</td><td>quedan todas</td></tr></tbody></table></div><p>No crea ningún átomo. Los dibujados no cambian al abrir un formulario en el navegador ni al escribir; uno que dibujó un servidor hace 11 más al abrir 30 campos (559 en vez de 548), en las mismas pasadas. Los 23 presupuestos de dibujado quedan como estaban. Total de todos los archivos: 455,8 → 457,6 kB de 480. Entrada del cliente en esm con gzip: 37,7 → 38,1 kB de 50.</p><p>Las auditorías del 19 y del 22 de noviembre dejaron anotado que la entrada de servidor y la hidratación quedaban fuera. El análisis del 23 de diciembre miró lo que muestra el HTML del servidor, no lo que alguien hace en él.</p><p><b>6 hallazgos:</b> cuatro corregidos (BUG-HY1 a BUG-HY3 y HUE-06), una prueba inestable que ya lo era (FLK-HY1) y uno para volver a mirar cuando React publique su propia respuesta (INV-HY1).</p>',
    },
    {
      id: 'audit-pr236',
      title: 'Auditoría del PR #236',
      date: '2026-12-27',
      summary:
        '<p>Solo lo que cambia el PR #236, en <code>fc5f250</code>, comparado con la librería de <code>main</code> (<code>0ebc930</code>) y con la cima de la pila (#239, <code>9f7afef</code>). Cada prueba se corrió en las tres versiones y en Chromium, Firefox y WebKit.</p><p><b>15 hallazgos: 1 crítico, 11 mejoras y 3 optimizaciones.</b></p><ul><li><b>Regresiones que trae la #236:</b> BUG-ED1, BUG-ED2, BUG-ED3 y BUG-ED4. En SEC-ED1 el aviso equivocado ya estaba en <code>main</code> y lo nuevo es que se pierde una fila.</li><li><b>Ya estaban en <code>main</code>:</b> BUG-ED5 a BUG-ED11, U-ED1 y U-ED2.</li><li>Los 14 siguen en la cima.</li></ul><p><b>Corregidos en la misma #236:</b> los cinco que traía, BUG-ED6, BUG-ED7, BUG-ED10, BUG-ED11, U-ED2 y R-ED1. Siete salían de la misma causa y se corrigieron de una vez: decidir en un solo sitio qué contesta el host y qué dice por su cuenta. Siguen abiertos BUG-ED5, BUG-ED8, BUG-ED9 y U-ED1, y se agregaron cinco que ya estaban en <code>main</code>: BUG-ED14, abierto, BUG-ED12, que se corrigió después, y BUG-ED15, BUG-ED16 y BUG-ED17, que se corrigieron con la misma causa.</p><div class="table-wrap"><table><thead><tr><th>Medición</th><th><code>main</code></th><th>#236</th></tr></thead><tbody><tr><td>Dibujados en 46 acciones (abrir, escribir, vaciar, agregar, quitar, ocultar, host tardío)</td><td>línea base</td><td>idénticos en las 46; el trabajo alrededor es igual en 33 y baja en 13</td></tr><tr><td>Presupuestos <code>@render</code></td><td>22 de 22</td><td>22 de 22, sin cambiar ninguno</td></tr><tr><td>Quitar la primera de 300 filas</td><td>202 ms</td><td>108 ms</td></tr><tr><td>El host contesta tarde tras quitar la primera de 300</td><td>93 ms</td><td>41 ms</td></tr><tr><td>Agregar una fila a 300</td><td>27,5 ms</td><td>34,1 ms</td></tr><tr><td>Abrir 600 campos</td><td>87,9 ms</td><td>93,1 ms (R-ED1)</td></tr><tr><td>Camino principal, esm, gzip</td><td>36,8 kB</td><td>38,2 kB, de 50</td></tr></tbody></table></div><p>También se comprobó, sin hallazgos: los nombres <code>__proto__</code>, <code>length</code> y <code>0</code>, las etiquetas e identificadores después de quitar una fila, y las herramientas de agentes en tres hosts. Quedó fuera: un lector de pantalla de verdad, la entrada de servidor y las llamadas inválidas de agentes.</p><p class="muted">Producción (<code>next start</code>), los dibujados con <code>benchmark:probes --strict</code>. Los tiempos son medianas de 5 muestras por lado, por turnos, con otras pruebas corriendo en el equipo.</p>',
    },
    {
      id: 'test-audit-pr236',
      title: 'Auditoría de pruebas del PR #236',
      date: '2026-12-27',
      summary:
        '<p>Solo las pruebas que agrega o cambia el PR #236 (80 casos nuevos en 9 archivos e2e, y 4 archivos de unidad) y lo que ese PR cambia en la librería, en <code>fc5f250</code>.</p><p><b>7 hallazgos: ninguno crítico, 6 mejoras y 1 optimización.</b> Tres huecos (HUE-EP1, HUE-EP2, HUE-EP3), una prueba que no prueba lo que dice (VAC-EP1), una repetida (DUP-EP1), una espera de un segundo que pagan todas las que envían (LEN-EP1) y un fallo de la librería, que ya estaba en <code>main</code>, por investigar (INV-EP1).</p><div class="table-wrap"><table><thead><tr><th>Roturas a propósito</th><th>Cuántas</th></tr></thead><tbody><tr><td>Corridas</td><td>84 de 133 escritas</td></tr><tr><td>Que nota alguna prueba</td><td>71 (3 solo las de unidad, 2 solo Firefox y WebKit)</td></tr><tr><td>Que no nota ninguna</td><td>13: 6 son los huecos de arriba, 5 no cambian nada que se pueda ver, 1 es INV-EP1 y 1 quedó sin resolver</td></tr></tbody></table></div><div class="table-wrap"><table><thead><tr><th>Medición</th><th>Chromium</th><th>Firefox</th><th>WebKit</th></tr></thead><tbody><tr><td>Tiempo que suman los 80 casos en CI, 1 worker</td><td>106,5 s</td><td>101,5 s</td><td>121,0 s</td></tr><tr><td>Cada caso nuevo o cambiado, 5 veces, <code>--retries=0</code></td><td>415 de 415</td><td>415 de 415</td><td>415 de 415</td></tr></tbody></table></div><p>Las de unidad, en orden aleatorio con 5 semillas: 1486 de 1486 cada vez. Contra la librería de <code>main</code> fallan 63 de los 80 casos nuevos.</p><p><b>Corregidos en la misma #236:</b> los tres huecos, VAC-EP1 e INV-EP1. Las líneas nuevas se rompieron a propósito, de 44 maneras, y las pruebas notan 43. La otra no cambia lo que hace el formulario: anotar solo lo que quedó viejo cuando el host devuelve filas ahorra, en una lista de 300, 1,2 ms por letra. De lo que escribe la rama, las pruebas de Chromium recorren 231 de 234 condiciones, en compilación de producción. Las otras tres son una protección que ya estaba en <code>main</code> y dos que solo se usan en desarrollo, que también se notan al romperlas.</p><p>Quedó fuera: 49 de las 133 roturas en el navegador, y correr cada caso e2e solo en su propio proceso.</p>',
    },
  ],
  findings: [
    {
      code: 'BUG-HY1',
      title:
        'Lo que alguien escribe o elige antes de que llegue el código de la página se queda en pantalla, pero el formulario no se entera y lo borra en cuanto el campo muestra un error',
      sev: 'mejora',
      sevNote:
        'le pasa a cualquier persona con una conexión lenta, en un formulario que dibuja un servidor',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/typed-before-ready',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p>No había código para eso: cada campo parte del valor que el host o su definición le dan (<code>packages/luna-react/src/client/hook/use-resolved-value.ts</code>), y lo que ya tenía el control en pantalla no se leía.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un formulario que dibuja un servidor se ve antes de funcionar. Al llegar el código, React deja en pantalla lo que la persona escribió, pero no avisa a nadie: el formulario guarda el campo vacío, no informa el cambio al host y no corre sus reglas. La siguiente vez que el campo se dibuja, al mostrar un error por ejemplo, el texto desaparece. A una casilla y a una lista del navegador les pasa lo mismo.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/early-changes.spec.ts</code>: <code>stays when a field is left with an error</code>, <code>is what a rule reads</code>, <code>stays when a rule writes there as the form opens</code>, <code>goes to the row it was typed in</code>, <code>is transformed as it is when typed later</code>, <code>can be emptying a field</code>, <code>counts in the browser’s own controls</code>, <code>counts when the browser puts it back</code> y <code>is nothing when nobody touched the form</code>. Abren <code>/hydrated</code> con el código de la página retenido, hacen lo que haría una persona y lo sueltan.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Sin la corrección fallan 8 de esos 9 casos en Chromium, Firefox y WebKit; el noveno vigila que no se informe nada cuando nadie tocó el formulario. Con ella pasan los 9, también en desarrollo, donde React corre los efectos dos veces.</p><p>En los formularios de una aplicación, con un nombre y un correo a medias escritos antes del código, el correo se borraba al salir del campo, al pulsar Enter y al pulsar el botón de enviar. Con la corrección queda como se escribió (Chromium y Firefox).</p><p>Un formulario que nadie toca informa al abrir lo mismo dibujado por el servidor que por el navegador: 44 campos de todos los tipos que registra el banco, sin valor, con valor inicial, con datos guardados, con vacíos guardados y dentro de dos filas de una lista, en los tres navegadores.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>9 roturas a propósito y las 9 las nota alguna prueba: no leer los controles, comparar con lo que guarda el formulario en vez de con el formulario sin tocar, no reiniciar la copia o reiniciarla con <code>copy.reset()</code> (que en un formulario con un campo llamado <code>reset</code> es ese campo), leer la casilla o las opciones múltiples como un texto, no contar un campo que se vació, leer también en un formulario que abre el navegador, e informar dos veces en desarrollo.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Comparar lo que hay en pantalla con el formulario sin tocar: 0,1 ms con 12 campos y 1,0 ms con 200; con el procesador 6 veces más lento, 0,8 y 5,7 ms (Chromium, producción, mediana de 15). Una sola vez y solo en un formulario que dibujó un servidor.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>packages/luna-react/src/client/hook/use-early-changes.ts</code>. Cuando el formulario toma lo que dibujó un servidor, compara lo que cada control enviaría con lo que enviaría sin que nadie lo tocara, y lo que cambió entra como un cambio de la persona: se guarda, se informa con <code>source: &#39;user&#39;</code> y corre sus reglas. El formulario sin tocar es una copia que reinicia el propio navegador, porque no siempre muestra lo que dice el HTML: una caja de una línea quita los saltos y una lista sin nada elegido muestra su primera opción. También entra lo que el navegador repone solo cuando alguien vuelve a la página.</p><p><b>Límite:</b> una caja de varias líneas que ya venía con texto. Ahí es React quien vuelve a poner el texto del servidor, antes de que corra nada de la librería. Está en <code>docs/setup.md</code>.</p>',
        },
      ],
    },
    {
      code: 'BUG-HY2',
      title:
        'Un formulario enviado antes de que llegue el código, y que falla, vuelve con las listas, las opciones y las casillas del navegador vacías',
      sev: 'mejora',
      sevNote: 'si se corrige el error y se vuelve a enviar, salen vacías',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/typed-before-ready',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-form-action.ts</code>: la función que el formulario le da a React como <code>action</code>. En uso normal no se llama, porque <code>packages/luna-react/src/component/form.tsx</code> atiende el envío.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>React guarda un envío hecho antes de tiempo, lo hace en cuanto puede y después reinicia el formulario, salga bien o mal. Con un error, <code>docs/forms/submit.md</code> promete que no se borra nada, y sí se borraba: la lista, la opción y la casilla del navegador volvían a como abrieron, mientras el formulario creía conservarlas. Corregido el error, el segundo envío salía sin ellas: <code>region: &#39;&#39;</code>, <code>terms: false</code>, <code>colors: []</code>.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/early-changes.spec.ts</code>: <code>stays when the form was sent with an error</code>, con lista, opción y casilla del navegador, un texto, un correo y una casilla de Radix que marca una regla; y <code>is what the form sends when it was sent by then</code>, el envío que sale bien, que ya funcionaba y ninguna prueba cuidaba.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>4 roturas a propósito y las 4 se notan: no frenar el reinicio, frenar solo el del navegador, frenar solo el de los controles de Radix, y frenar también los que la página pida después.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Un envío que hace React frena el reinicio que viene con él. El que hace la librería cuando el envío sale bien no pasa por ahí y sigue igual.</p>',
        },
      ],
    },
    {
      code: 'BUG-HY3',
      title:
        'Las teclas que llegan justo cuando un campo aparece se pierden, menos la última',
      sev: 'mejora',
      sevNote:
        'no alcanza a una persona; vuelve inestables las pruebas de quien usa la librería',
      cat: 'react',
      st: 'corregido',
      stLabel: 'Corregido en claude/typed-before-ready',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/input-base.tsx</code>. Al campo solo lo dibujaba el almacén, que cada campo oye desde un efecto de Jotai, y React corre los efectos después de mostrar lo que dibujó.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Entre que el campo está en pantalla y corre ese efecto, una tecla escribe en el almacén y nadie vuelve a dibujar el campo. React lo devuelve a lo que tenía, la tecla siguiente parte de ahí, y de varias seguidas queda la última. Pasa al tomar lo que dibujó un servidor, en un formulario que se abre dentro de una transición, y en un campo o una fila que una regla muestra con el formulario ya abierto. El enrutador de Next abre así sus pantallas, pero vuelve a dibujar por su cuenta en ese instante y lo tapa.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/early-changes.spec.ts</code>: <code>is not lost in the moment the form comes alive</code>, <code>is not lost in a form that opens in a transition</code>, <code>is not lost in a field a rule shows</code> y <code>is not lost in a row a rule gives</code>. Escriben dos letras en el instante exacto, después del dibujado y antes de los efectos, así que no dependen de la velocidad del equipo.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Sin la corrección fallan los 4 casos en los tres navegadores.</p><p>Los pasos de la prueba inestable de la aplicación, repetidos: 13 de 222 fallan con la librería de antes y 0 de 430 con la corrección (Chromium, producción, las dos a la vez). Al fallar, del nombre quedaba solo la última letra.</p><p>En un formulario que se abre en una transición, tecleando en cuanto toma el foco: Chromium con el procesador 6 veces más lento perdía letras en 8 de 25 aperturas; con la corrección, en 0 de 25. En WebKit y Firefox, sin frenarlos, ese guion no llegó a tiempo en ninguna.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>Sin el dibujado del campo fallan los 4 casos.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Ninguno: el campo se dibuja una vez por tecla, como antes. Abrir 30 campos son 543 dibujados en 3 pasadas con y sin ella, y escribir una letra, 3 en una (17 si el host contesta).</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El campo se dibuja él mismo cuando su control cambia, como cualquier input controlado de React. Es el mismo dibujado que pide el almacén, así que React hace uno solo.</p><p>La primera corrección (26 de diciembre) volvía a dibujar el formulario entero desde un efecto de diseño al abrirlo. Cubría solo ese momento, y un campo que una regla muestra después seguía perdiendo teclas.</p>',
        },
      ],
    },
    {
      code: 'HUE-06',
      title:
        'Ninguna prueba hacía nada en un formulario antes de que funcionara: las páginas del banco no lo permitían',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en claude/typed-before-ready',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>/</code> y <code>/reactive</code> leen su definición en el navegador, así que el servidor las manda sin campos. <code>/server</code> es el formulario estático, que no tiene código que esperar.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>De los 118 archivos de <code>tests/e2e</code>, solo dos miraban ese momento, y ninguno lo que alguien hace en un campo: <code>definition-ready.spec.ts</code> hace clic en Submit en el instante exacto y <code>server-entry.spec.ts</code> lee el HTML. En <code>/reactive</code>, además, el host vuelve a dibujar con cada cambio, y eso tapaba BUG-HY3. Tampoco había un formulario que se abriera en una transición.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>/hydrated</code> es la página que faltaba: el formulario de <code>/reactive</code> dibujado por el servidor. <code>tests/e2e/support/hydrated.ts</code> la abre con el código retenido y <code>tests/e2e/support/first-commit.ts</code> actúa en el primer dibujado, lo que antes solo hacía la prueba de Submit. <code>/reactive</code> aprendió <code>host.transition</code>. Los controles del navegador (<code>select/native</code>, <code>radio/native</code>, <code>checkbox/native</code> y <code>chips/native</code>) son inputs propios del banco: son los que se pueden usar sin código.</p>',
        },
      ],
    },
    {
      code: 'FLK-HY1',
      title:
        'Con el equipo cargado, la prueba que lee el resultado de un envío justo después del aviso de éxito lo encuentra todavía en curso',
      sev: 'optim',
      cat: 'pruebas',
      st: 'medido',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>tests/e2e/agent-tools.spec.ts :: should answer pending while a submission a person started is running</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La prueba espera el aviso «Form submitted successfully», que lo pone la página, y lee el resultado una sola vez. El formulario da el envío por terminado un instante después, cuando ya empezó de nuevo, así que la lectura dice <code>pending</code>. A un agente no le cambia nada: <code>pending</code> le pide que vuelva a leer.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Falló una vez en la suite completa, en Firefox. Repetida sobre producción con la carga en unos 40, falla 3 de 30 con la librería de antes, así que ya estaba. Esperando el resultado con <code>expect.poll</code>, 0 de 40; leyéndolo una vez, a la vez que esas, 2 de 40.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que la prueba espere el resultado con <code>expect.poll</code>.</p>',
        },
      ],
    },
    {
      code: 'INV-HY1',
      title:
        'Cuando React avise por su cuenta de lo escrito antes de tiempo, el formulario lo informaría dos veces',
      sev: 'optim',
      cat: 'react',
      st: 'investigar',
      audit: 'analisis-antes-del-codigo-2026-12-26',
      sections: [
        {
          label: 'Qué pasa',
          html: '<p>React prueba en su canal experimental avisar con <code>onChange</code> de lo que alguien cambió antes de que llegara el código. Next lo enciende con <code>experimental.hydrationChangeEvent</code>. Hoy no reemplaza la corrección de BUG-HY1, y con las dos un texto se informa dos veces.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Next 16.5.0, producción. Sola, la respuesta de React no avisa de una casilla que la persona cambió e informa un cambio que nadie hizo, el salto de línea que quita una caja de una línea: fallan 6 de los 15 casos de <code>early-changes.spec.ts</code> en Chromium. Con la corrección encima fallan 4 en los tres navegadores: lo escrito se informa dos veces y una casilla vuelve a como estaba.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>No hacer nada mientras sea experimental. Cuando React la publique, repetir <code>early-changes.spec.ts</code> con ella encendida: lo que React ya informe sobra en <code>use-early-changes.ts</code>.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV1',
      title:
        'Un campo con defaultValue vuelve a su valor inicial cuando la persona lo vacía, y el formulario envía lo que quitó',
      sev: 'crit',
      sevNote: 'envía un valor que la persona borró',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: "<p><code>packages/luna-core/src/helper/input.ts</code>, <code>getInputValue</code>: mostraba <code>defaultValue</code> siempre que el campo no tuviera un valor válido, y <code>''</code> no lo es. <code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>onEntryChange</code>: con el host sin valor para el campo, volvía a guardar el valor inicial encima de lo que hubiera. <code>packages/luna-react/src/client/hook/use-field-list.ts</code>, <code>applyRows</code>: las filas que el host devuelve en un deshacer rellenaban lo vaciado.</p>",
        },
        {
          label: 'Qué pasa',
          html: "<p>Con <code>defaultValue: 'Ana'</code>, borrar el texto lo deja en «Ana» al instante. Un campo <code>required</code> con valor inicial nunca se encuentra vacío, y un <code>chips</code> no se puede dejar sin selección. Pasa en un formulario que guarda sus valores y en uno controlado, escrito a mano o vaciado por una regla <code>value</code>.</p><p>La misma causa reemplaza lo escrito en dos casos más: un campo con <code>keepValue</code> que se oculta y se muestra vuelve a su valor inicial, o a un <code>value</code> que el host nunca cambió; y un <code>chips</code> pierde lo elegido cuando la definición se reconstruye con el mismo valor inicial.</p>",
        },
        {
          label: 'Riesgo',
          html: '<p>El formulario envía un valor que la persona quitó, y ella no lo puede evitar.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/default-value.spec.ts</code> (vaciar por tipo de campo, <code>required</code>, empezar de nuevo, vaciado por una regla en pantalla y al mostrarse, Sí/No, <code>keepValue</code>, definición reconstruida), <code>tests/e2e/server-entry.spec.ts</code>, <code>tests/e2e/late-echo.spec.ts :: puts a defaultValue back on a reset after the host stored the clear as …</code>, <code>tests/unit/helper/input.spec.ts</code> y <code>tests/unit/is-type.spec.ts</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>13 roturas a propósito, de a una y sobre el código compilado: que el texto vacío vuelva a dar paso al valor inicial, en la pantalla, en el servidor o al mirar al host; que una selección vacía no cuente como vaciada; que restablecer no lo devuelva; que una definición reconstruida lo aplique otra vez; que un Sí/No se quede sin su excepción; que un deshacer rellene lo vaciado. Alguna prueba de navegador falla con cada una.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El valor inicial es donde el campo empieza y nada más. <code>isEmptied</code> (<code>luna-core</code>) reconoce lo que deja una persona al vaciar: un texto vacío, ninguna selección o un rango sin extremos. Eso ya no se cambia por el valor inicial, salvo en un Sí/No, que no tiene estado vacío y envía el suyo. Vuelve cuando el host retira el valor que tenía (restablecer, deshacer, cambiar de registro), cuando el formulario empieza de nuevo y cuando el campo se muestra otra vez sin <code>keepValue</code>. Una definición con otro valor inicial cambia solo los campos que nadie tocó. Reemplaza <code>heldOnMount</code> y <code>namedRef</code> de BUG-VC1, y sus pruebas siguen pasando.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV2',
      title:
        'Al quitar una fila, las que suben toman lo que el host todavía guarda de la quitada: en un formulario que guarda sus valores se va la fila equivocada',
      sev: 'crit',
      sevNote: 'se envía la fila que se quitó y se pierde otra',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-host-entry.ts</code>: el campo pedía su valor al registro del host con la posición <b>nueva</b> de su fila, y hasta que el host responde el registro conserva las posiciones <b>anteriores</b>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con <code>value</code> de tres filas en <code>/</code>, quitar la primera deja en pantalla y en el envío la primera y la segunda: la tercera desaparece. Una fila agregada después trae los valores de la quitada, igual que una fila que asigna una regla <code>value</code> después de asignar menos. Con un host que no guarda las claves vacías, los campos en blanco de la fila que sube toman los de la quitada.</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>Pérdida de datos sin aviso en cualquier formulario con una lista que reciba <code>value</code> y no lo devuelva actualizado, que es un uso documentado.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-remove-nonlast-hydrated.spec.ts</code> (lo que se envía, lo que queda en blanco con tres hosts, la fila agregada después), <code>tests/e2e/list-remove-nonlast-typed.spec.ts</code>, <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts</code> y los casos de filas de <code>tests/e2e/late-echo.spec.ts</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>64 mediciones de agregar, quitar, deshacer y responder tarde, en cuatro hosts, con y sin valor inicial: 45 bien en 0.1.9 y las 64 con la corrección.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>10 roturas: que los campos pregunten por la posición de pantalla, que una fila que el host no tiene lea la que había, que no se anoten las filas de una regla o las que el host devuelve, que la lista no lea la respuesta o la lea cuando el host no tiene su fila. Todas las nota alguna prueba de navegador.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Al quitar una fila, la lista le dice al host lo que tiene cada campo de las que suben, y queda anotado con su nombre nuevo (<code>tellHost</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>). Lo que el host todavía guarda bajo ese nombre se lee como una respuesta que falta, y a la fila no le llega. La primera versión guardaba en cada lista qué filas tenía el registro del host; se cambió en la misma #236, con BUG-ED1. Ningún átomo nuevo.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV3',
      title:
        'Con un host que guarda los vacíos como null o sin la clave, lo que se escribe después de vaciar un campo se pierde',
      sev: 'mejora',
      sevNote: 'solo si el host responde tarde; hay que volver a escribir',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: "<p><code>packages/luna-react/src/client/hook/use-value.ts</code>: <code>isLateEcho</code> comparaba lo que el host devuelve con lo informado tal cual, y <code>null</code> o una clave ausente no son iguales a <code>''</code>. Además, un vacío del host sobre un campo ya vacío se escribía como un cambio del host.</p>",
        },
        {
          label: 'Qué pasa',
          html: '<p>La persona vacía el campo, escribe otro texto y entonces llega la respuesta al vaciado. El campo la toma como una decisión del host y queda en blanco, o en su valor inicial. Con <code>null</code> y sin clave, además, se retira lo que una regla <code>state</code> con <code>empty</code> acababa de mostrar.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/late-echo.spec.ts :: keeps what was typed after a clear the host hands back late as …</code> y <code>leaves a field with a default empty when the host stores the clear as …</code>, con los cuatro modos de guardar un vacío (<code>host.blank</code> en <code>/reactive</code>). Antes de la corrección fallaban tres de los cuatro: solo pasaba el texto vacío. <code>keeps what a state rule shows for an empty field when the host stores the clear as null</code> y <code>leaves chips with a default unpicked when the host stores no key for them</code> cuidan los otros dos bordes.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>3 roturas: que solo el texto vacío sea eco de un vacío, que un vacío del host sobre un campo vacío cuente como un cambio y que la espera se olvide al reconstruir la definición. Las tres las nota alguna prueba de navegador.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El eco de un vacío es un texto vacío, <code>null</code> o ningún valor (<code>isEchoOf</code>, en <code>late-echo.ts</code>), y un vacío del host sobre un campo vacío no cambia nada. Límite aceptado: un host que nunca devuelve lo que recibe y cambia el registro entero sin cambiar la <code>key</code> del formulario.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV4',
      title:
        'Al agregar o quitar una fila, la lista informa valores que ya no están: lo que una regla ocultó, o lo que se vació en un host que guarda null',
      sev: 'mejora',
      sevNote: 'el host vuelve a guardar un valor borrado',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/compose-list-value.ts</code>, <code>readLeaf</code>: para un campo sin valor en el almacén devolvía el del registro con que se abrió la lista.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con filas <code>a1 b2</code>, ocultar con una regla el <code>1</code> y agregar una fila informa <code>x1 b2</code>: el host lo guarda otra vez y al mostrar el campo vuelve el <code>1</code>. Lo mismo al vaciar el campo con un host que guarda <code>null</code>, y cuando el propio host lo retira, como en un deshacer.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/hidden-clear.spec.ts :: leaves what it cleared in a row gone when another row is added</code> y <code>tests/e2e/empty-value.spec.ts :: should not bring back what was emptied in a row when another is added</code> y <code>… taken back …</code>. Las tres fallaban antes de la corrección. <code>should report a blank the way the host holds it when a row is added</code> cuida lo que no debe cambiar.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>2 roturas: que el valor de apertura responda siempre, que devuelve lo borrado, o nunca, que cambia un <code>null</code> del host por nada. Las dos las nota alguna prueba de navegador.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Lo que no está en el almacén se lee de lo último que se le dijo al host y, si no hay nada sin contestar, de lo que él tiene (<code>readHostValue</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>). El valor con que se abrió el formulario ya no responde por ningún campo.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV6',
      title:
        'Con un host que responde tarde, se pierde lo que se escribe en una fila recién agregada, y una fila nueva toma lo de la quitada',
      sev: 'mejora',
      sevNote: 'solo si el host responde tarde',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>: el campo solo recordaba lo que informaba él, y la lista informa por todos los campos de sus filas cada vez que se agrega o se quita una. <code>packages/luna-react/src/client/hook/use-field-list.ts</code>: la lista solo recordaba <b>cuántas</b> filas informó, no cuáles.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Al agregar una fila y escribir en ella antes de que el host conteste, llega la fila en blanco que la lista informó y borra lo escrito. Quitar una fila y agregar otra deja la misma cantidad, así que la nueva toma lo que se había escrito en la quitada. Y una lista dentro de una fila que sube recupera lo que se quitó de ella.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/late-echo.spec.ts</code>: <code>keeps what was typed in a row just added when the host answers, …</code> (cuatro modos de guardar un vacío), <code>starts blank a row added after a removal when the host answers what was typed before</code>, <code>keeps out of a row just added what was typed in the one removed before</code>, <code>keeps what is left of a list in a row that moved up when the host answers the row</code>, <code>keeps a pick made before the host answers a row added</code> y los demás casos de filas, y de listas dentro de filas, de ese archivo. Varios salieron de reducir a sus pasos mínimos las secuencias al azar que delataban una rotura. También <code>tests/unit/late-echo.spec.ts</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Secuencias al azar de escribir, vaciar, agregar, quitar y contestar, comparadas con lo que debe quedar en pantalla. En cada celda: secuencias, cuántas se vieron mal en algún paso y cuántas al terminar.</p><div class="table-wrap"><table><thead><tr><th>Formulario y host</th><th>0.1.9</th><th>Con la corrección</th></tr></thead><tbody><tr><td>Una lista, host anidado</td><td>3385 · 2033 · 618</td><td>5249 · 18 · 1</td></tr><tr><td>Una lista con valor inicial, host anidado</td><td>4707 · 3682 · 1780</td><td>4721 · 8 · 1</td></tr><tr><td>Una lista dentro de una fila, host anidado</td><td>3012 · 1808 · 369</td><td>4279 · 29 · 0</td></tr><tr><td>Una lista con valor inicial, host plano que entrega juntos los informes de una acción</td><td>5123 · 3895 · 1356</td><td>5195 · 0 · 0</td></tr><tr><td>Una lista, host plano que los entrega de a uno</td><td>3328 · 1976 · 103</td><td>5217 · 943 · 1</td></tr><tr><td>Una lista con valor inicial, host plano que los entrega de a uno</td><td>3862 · 2996 · 1004</td><td>4702 · 871 · 75</td></tr></tbody></table></div><p>Las dos últimas son el límite documentado. En las otras, las que quedan son dos informes con el mismo contenido, que no se pueden distinguir.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>22 roturas de lo que se anota, cuándo se suelta y cómo se reconocen las filas. Las pruebas de navegador notan 20; las otras 2 (comparar las filas enteras y soltar una respuesta que difiere) solo las unitarias de <code>late-echo</code>. Las que sobrevivieron a la primera vuelta tienen hoy su prueba, y una de ellas mostró que faltaba una comprobación, que volvió.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Lo que la lista informa de sus filas queda anotado para cada campo, con el nombre que usa el host y en orden (<code>tellHost</code>). Cuando él entrega algo, la lista y los campos de sus filas se leen juntos para saber hasta qué informe va (<code>findAnswered</code>): el mismo valor puede contestar a varios, y los demás campos dicen a cuál. Lo anotado se suelta en cuanto el host lo contesta: desde ahí, entregar otra vez el valor anterior es rechazar el cambio, como un host que limita cuántas opciones se eligen. La primera versión comparaba filas enteras; se cambió en la misma #236, con BUG-ED1, donde está la medida de ahora.</p><p>Límite documentado en <code>docs/setup.md</code>: un host que guarda cada nombre por separado y entrega de a uno los informes de una misma acción tiene por un momento la mitad vieja, y la fila la muestra hasta que llega el resto.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV7',
      title:
        'Un formulario se dibuja en blanco y toma el value del host un instante después: parpadea, pisa lo que se escribe en ese instante y sale sin valores en el HTML del servidor',
      sev: 'mejora',
      sevNote: 'se ve en cada apertura',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/form.tsx</code> escribía el registro del host desde un efecto, cuando los campos ya estaban dibujados, y <code>packages/luna-react/src/client/hook/use-value.ts</code> tomaba su valor en el dibujado siguiente.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Con <code>value: { name: 'Ana' }</code> el campo aparece vacío, o con su <code>defaultValue</code>, y luego cambia a «Ana». En el HTML que manda el servidor todos los campos van en blanco, también los de las filas de una lista, y una descripción con <code>{value}</code> dice «Hola » sin el nombre. Lo que alguien escribe antes de que llegue el valor se pierde, como ya anotaba el PR #71. Y un botón de opción o una casilla que reciben su valor ya dibujados se hacen clic solos: un menú que se estaba cerrando por el clic de la persona se queda abierto.</p>",
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/initial-value.spec.ts :: shows the value it is given and nothing before it</code> (anota cada texto que muestra cada campo, no solo el último), <code>opens without a click or a change nobody made</code> y <code>tests/e2e/server-entry.spec.ts :: should put the value the host passes in the HTML of the client form</code>. Ninguna prueba lo miraba: todas esperaban al valor final, que siempre llegaba.</p><p>Y para que el campo no enseñe lo que ya se fue: <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: leave blank a key they do not carry, when …</code>, con un host que escucha, uno que tarda y uno que no contesta, y <code>tests/unit/host-value-store.spec.ts :: says what the host was last told to who had read what it was told before</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Abriendo diez veces, con 0.1.9 las diez muestran algo antes del valor; con la corrección, ninguna. Al abrir con un botón de opción, una casilla y un selector, 0.1.9 hace por su cuenta dos clics y un cambio; ahora ninguno. Un formulario dibujado por un servidor y tomado por Chromium conserva sus 27 controles sin que React encuentre diferencias, en desarrollo y en producción, con el servidor en la misma zona horaria y en otra.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>18 roturas a mano de lo que se agregó: el almacén que nace con el registro del host, lo que muestra un campo antes de guardarlo, lo que el formulario le dijo al host, cuándo toma lo que dice el host y cuándo no, y la fecha que espera al navegador. Todas las nota alguna prueba.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El almacén de cada formulario nace con el registro del host (<code>openStore</code>). Un campo muestra lo que el formulario guarda y, mientras no guarda nada, lo que va a tomar, que calcula la misma función que después lo toma (<code>takeFromHost</code>, en <code>packages/luna-react/src/client/hook/use-value.ts</code>). Lo que el formulario le dice al host queda en la misma entrada que lee el campo (<code>isTold</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>): leído aparte, un campo que una regla dejaba en blanco al cambiar las filas de una lista seguía mostrando lo anterior. Una descripción que escribe una fecha la espera del navegador: el día depende de la zona horaria, y con un servidor en otra React encontraba un texto distinto y dibujaba todo el formulario de nuevo.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV8',
      title:
        'Lo que una regla value escribe al abrir se avisa al host, pero la pantalla y el envío conservan el valor con que se abrió',
      sev: 'crit',
      sevNote: 'envía un valor distinto del que avisó',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p>La misma causa que BUG-DV7: la regla escribía antes de que el campo tomara el valor del host, que caía encima.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Con <code>value</code> de <code>title: 'Ana'</code> y <code>slug: 'saved'</code>, y una regla que copia <code>{value}!</code> en <code>slug</code>, el host recibe <code>slug: 'Ana!'</code> y el campo muestra y envía «saved». Pasa cuando el host no devuelve lo que se le avisa o tarda en hacerlo; con uno que contesta enseguida sale bien. Las filas que una regla asigna a una lista ya quedaban bien.</p><p>Con reglas encadenadas el formulario se contradice: si <code>a</code> escribe en <code>b</code>, y <code>b</code> escribe en <code>c</code> y oculta <code>d</code>, la pantalla deja en <code>b</code> lo guardado, pero <code>c</code> y <code>d</code> ya siguen al valor nuevo.</p>",
        },
        {
          label: 'Prueba',
          html: '<p>Las que tenía comprobaban que una regla escribe al abrir sobre lo guardado. Con C-DV2 ya no lo hace, así que se cambiaron: <code>tests/e2e/initial-value-events.spec.ts :: leave what the host saved until somebody changes the field</code>, con cinco hosts, mira a la vez lo que se ve y lo que se avisa, y <code>leave what the form sends as the host saved it</code> lo que se envía. Que el campo tome el valor del host antes de que corran las reglas lo cuida <code>tests/e2e/initial-value.spec.ts :: shows nothing once a rule leaves it with no value</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Lo que se ve y se envía lo arregló la primera parte: el campo toma el valor del host antes de que corran las reglas de apertura, así que lo que ellas escriben es lo último, como dice <code>docs/events/change.md</code>. Lo que dice el formulario y lo que se ve ya no se contradicen; qué debe ganar, si la regla o lo guardado, lo decidió después C-DV2.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV9',
      title:
        'El encabezado de una fila sigue mostrando el texto con que se abrió después de que la fila lo perdió',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-resolved-value.ts</code>: cuando el formulario no guardaba nada bajo un nombre, el encabezado leía las filas con que se abrió la lista, por posición.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una regla oculta un campo de la fila y su texto sigue en el encabezado; igual si el host lo retira. En una lista con <code>max</code> que se abrió con más filas de las que caben, quitar una y agregar otra muestra en la nueva el texto de la que no cupo. Y lo que el host guarda en la fila además de sus campos, como el título de una sección que se edita en otra parte, se queda como estaba al abrir cuando el host lo cambia.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-collapsible-preview.spec.ts</code>, los diez casos de <code>Header of a row</code>. Con la librería de <code>main</code> pasa uno solo, el que fija que una condición sigue contando como vacío lo que está en blanco.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>13 roturas a mano de lo que lee el encabezado: todas las nota alguna prueba. A una no la notaba ninguna, la que separa un campo que el host ya no tiene de lo que la fila trae además de sus campos, y se completó <code>shows nothing of a field that comes back blank</code> para que la note.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El encabezado lee el formulario y, para lo que él no tiene, el registro del host en la posición de la fila. De un campo que una regla oculta no muestra nada: su valor salió del formulario, aunque el host lo siga teniendo. De lo que la fila trae además de sus campos, si el host lo pierde queda lo de la apertura. Mientras él no haya contestado qué filas tiene no se le pregunta. El valor deja de bajar como prop por la lista y sus filas.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV10',
      title:
        'Una lista que una regla oculta deja en el host una fila en blanco por cada una que tenía, y dentro de una fila vuelve con las del comienzo',
      sev: 'mejora',
      sevNote: 'guarda filas vacías',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>clearTargets</code>: avisaba de los valores de la lista y no de la lista, y los nombraba con el identificador de la fila cuando la regla era de un campo de fuera. <code>packages/luna-react/src/client/hook/use-field-list.ts</code>: al irse dejaba sus filas anotadas, ya vacías.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Ocultar una lista de dos filas deja <code>[{}, {}]</code> en lo que el host guarda; al mostrarla vuelven dos filas en blanco. Si antes se quitó la primera, los valores que se avisan como borrados son los de <code>items.1</code> y <code>items.2</code>, y lo que tenía <code>items.0</code> vuelve (la segunda mitad de BUG-ED8). Si está dentro de una fila, vuelven las filas con que se abrió el formulario aunque al host se le dijo que ya no estaban, y agregar otra fila las informa otra vez.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/hidden-clear.spec.ts :: leaves no blank row of a list it hid, on screen or in the host</code>, <code>reports the lists it hid from the inside out, after what they held</code> y <code>says nothing of rows the host has taken away itself</code>. En <code>tests/e2e/list-nested-keep-value.spec.ts</code>, <code>comes back without them</code>, <code>is reported without rows when another row is added</code> y <code>when another row is added while it is hidden</code>. En <code>tests/e2e/list-visibility.spec.ts</code>, <code>opens anew from a rule when the host …</code>, con cinco clases de host. Y <code>tests/e2e/list-rows-by-position.spec.ts :: is told to the host when a rule hides the list</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>13 roturas a mano de cómo se avisa, se nombra y se guarda una lista: todas las nota alguna prueba. A una no la notaba ninguna, la que deja que una lista dentro de una fila tome por palabra del host lo que el propio formulario dice de ella, y se agregó <code>tests/e2e/value-change-cause.spec.ts :: names the field a person picked for rows a rule assigned to a list in a row</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Cada lista anota su definición con sus filas (<code>HeldList</code>, en <code>packages/luna-react/src/client/lib/list-store.ts</code>), así que se puede avisar como un campo, y son ellas las que dicen la posición de cada nombre. Después de sus valores se avisa la lista misma como <code>undefined</code>, y primero la que está dentro de otra: al revés, un host que escribe cada nombre volvería a construir las filas. Lo que una regla quita se anota también para un host que no escucha. Con eso la lista abre siempre con lo que el host tendrá, sus filas mínimas, conteste cuando conteste, y sobra el caso especial que la hacía olvidar lo avisado (<code>forgetLists</code>). Es un aviso nuevo para el host, descrito en <code>docs/events/change.md</code>.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV11',
      title:
        'Un campo de una fila que una regla oculta al abrir se avisa como borrado, sin que nadie haya tocado el formulario',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>clearTargets</code>. Fuera de una lista no pasaba porque el campo todavía no tenía su valor.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Abrir el formulario le dice al host que ese valor ya no está, y uno que guarda solo lo pierde.</p><p>Con dos reglas sobre el mismo campo, una que lo oculta y otra que lo muestra, el campo no sale de la pantalla, pero la primera ya se llevó su valor. En 0.1.9, según cuál de las dos estuviera antes en el formulario, el campo quedaba en blanco y el host recibía que se borró, sin que nadie tocara nada.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/hidden-clear.spec.ts :: says nothing of what a rule hides as the form opens</code>. Con dos reglas: <code>tests/e2e/initial-value.spec.ts :: keeps what one rule hides and another shows</code>, y en <code>hidden-clear.spec.ts</code> <code>shows nothing for a field hidden as the form opens</code>, <code>says nothing of what is hidden by a field a rule hides and another shows</code> y <code>keeps the rows of a list a rule hides and another shows</code>, cada uno con las reglas antes y después del campo.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>6 roturas a mano de lo que se limpia al abrir y de lo que el host repite: todas las nota alguna prueba.</p>',
        },
        {
          label: 'Corrección',
          html: "<p>Lo que las reglas ocultan al abrir se limpia sin avisar, así que el host lo sigue teniendo, y él repite lo que tiene para los campos que siguen en pantalla (<code>repeatHost</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>). El que otra regla muestra recupera su valor y vuelve a correr sus reglas como parte de la apertura. Lo que escribe una regla <code>value</code> se sigue avisando con <code>cause.source: 'mount'</code>.</p>",
        },
      ],
    },
    {
      code: 'BUG-DV12',
      title:
        'En un control registrado con un tipo propio, el primer borrado se pierde',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/input-selectable.tsx</code>: un cambio vacío que llega después de poner un valor se tomaba por la respuesta del propio control, sin mirar si el control ya lo había recibido.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La primera vez que alguien limpia el control después de abrir, o después de que el host escribe, el valor sigue ahí. La segunda vez sí se va.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/select-default-value-skip.spec.ts :: a control of a type of its own is cleared the first time</code>. Para que el resguardo siga en pie, <code>a control that answers … changes nothing</code>, con el valor de apertura, el que escribe el host, el inicial y el de una regla, y <code>an editor that reports later on what was written in it changes nothing</code>. Para lo que el control corrige, <code>what a control corrects as it takes a value in stays</code>, con un host que escucha y con uno que no.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>9 roturas a mano de lo que contesta un control: ocho las nota alguna prueba. La otra quita que la repetición se espere una sola vez, algo que ya hacía 0.1.9: no cambia nada que la persona vea, y es lo que propone BUG-DV21.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El resguardo dura lo que el control tarda en tomar el valor: desde que se lo entregan hasta que corren sus efectos (<code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>isTakingValue</code>). Lo que el control diga ahí es su respuesta: un vacío o el mismo valor no son un cambio de nadie, venga el valor del host, de una regla, de un agente o de <code>defaultValue</code>. Y si lo corrige, queda lo corregido, que es más nuevo que lo que dijo el host. Cubre también el valor con que se abre el formulario, que con el valor puesto desde el primer dibujado se habría perdido.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV13',
      title:
        'Una lista dentro de una fila que se va y vuelve porque el host cambió la definición mezcla sus filas con una que se quitó',
      sev: 'optim',
      sevNote:
        'solo al cambiar la definición, con un host que no ha contestado',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-value-first-render',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code> y <code>packages/luna-react/src/client/hook/use-host-rows.ts</code>, que ya no existe: la lista conservaba sus filas, pero cuáles de ellas tenía el host vivía en el componente y se perdía con él.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con tres filas <code>a/x, b, c/z</code> se quita la primera, el host entrega una definición donde la lista está <code>hidden</code> y luego la de antes. Debe volver <code>b, c/z</code> y vuelve <code>a/x, b/z</code>. En 0.1.9 pasa igual. Una regla que la oculta no pasa por aquí: se lleva las filas.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/definition-swap.spec.ts :: should keep the removed row out of a list the definition had left out</code>, que falla con la librería de <code>main</code>, y <code>should bring back the row added to a list the definition had left out</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Lo que se le dijo al host vive en el almacén del formulario y no en la lista (<code>tellHost</code>, BUG-ED1), así que sigue ahí cuando la lista vuelve.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV15',
      title:
        'Lo que alguien cambia mientras cargan las opciones de un select se pierde cuando su regla de apertura corre',
      sev: 'mejora',
      sevNote: 'solo con opciones que tardan en llegar',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-replayed-change-events.ts</code>: un select con <code>source</code> espera sus opciones para correr las reglas de apertura, y entretanto el formulario ya se puede usar.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con un país guardado y una regla que escribe en otro campo, la persona escribe en ese campo, borra un texto, agrega o quita una fila, y al llegar las opciones la regla lo reemplaza. Igual con lo que llena un agente.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/initial-value-events.spec.ts :: leave what a person changes while the options load</code> y <code>leave what an agent changes while the options load</code>. Las dos fallan en 0.1.9 y en <code>main</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>La de C-DV2: la regla de apertura mira quién dio lo que el formulario tiene en ese momento, y no solo lo que el host guardó.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV17',
      title:
        'En un formulario que no pasa onValueChange, el host no puede vaciar una lista a la que una regla o un agente le dio filas',
      sev: 'mejora',
      sevNote: 'solo si el host entrega otras filas después de abrir',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/late-echo.ts</code>: la lista esperaba que el host devolviera las filas nuevas, y a un host que no escucha nadie se las dijo.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una regla deja dos filas. El host entrega <code>[]</code> y siguen las dos; entrega una sola, tantas como tenía al abrir, y esa reemplaza la primera y la segunda se queda.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: give way to the one a host that hears of no change hands</code> y <code>give way to none a host that hears of no change hands</code>, con <code>host.listens: false</code> en <code>/reactive</code>. Las dos fallan en 0.1.9 y en <code>main</code>. Que no se tome por suyo lo que ya tenía, ni por repetido lo que la persona había escrito, lo cuidan <code>tests/e2e/late-echo.spec.ts :: keeps what was typed when a host that hears of no change hands what it had</code> y <code>takes what a host that hears of no change hands, typed before or not</code>. Y <code>tests/unit/host-value-store.spec.ts :: says all that a host which hears of no change hands, but what it held</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>4 roturas a mano: que ese host cuente como uno que contesta, que lo escrito por la persona se tome por algo que él ya tenía, y que volver a armar el mismo registro se tome por algo nuevo. Dos no las notaba ninguna prueba de navegador y ahora tienen su caso en <code>tests/e2e/late-echo.spec.ts</code>. Las 4 las nota alguna.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Lo que se anota para el host dice también si él escucha (<code>isHeard</code>). Uno que no pasa <code>onValueChange</code> no contesta nada: lo que entrega es suyo, salvo que repita lo que ya tenía.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV23',
      title:
        'Con un host que guarda la lista entera y contesta tarde, se pierde una fila recién agregada con lo que se escribió en ella',
      sev: 'crit',
      sevNote:
        'pierde lo escrito; lo trajo la primera parte, que no se ha publicado',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/late-echo.ts</code> y <code>packages/luna-react/src/client/lib/host-value-store.ts</code>, que leen si lo que entrega el host es una respuesta o es suyo.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una lista con un mínimo de una fila muestra una en blanco que el host no tiene. La persona escribe «dog» en ella, agrega otra y escribe «cat». El host contesta primero lo de «dog», y para guardarlo arma una lista de una fila. El formulario lo leía como la palabra del host sobre cuántas filas hay, quitaba la segunda y «cat» no volvía. En 0.1.9 la fila desaparecía un momento y al final estaba.</p><p>La misma causa tenía otras dos formas. Si el host nombra todos los campos de la fila que arma, el segundo campo que se llena en ella queda en blanco hasta que él contesta todo; esto pasa también en 0.1.9. Y si se empieza por la tercera fila en blanco, el host deja dos huecos antes, que se leían como si no hubiera filas.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Recorridos al azar de un host que contesta tarde y no dice nada por su cuenta (escribir, vaciar, agregar, quitar, contestar), en listas con mínimo de cero a tres filas: <code>main</code> termina con algo distinto en pantalla en 22 de 500; esta rama, en 4. Los que quedan son de un host que guarda la lista y además cada campo por su nombre, y se contradice él mismo hasta que contesta todo; <code>main</code> hace lo mismo.</p><p>No lo había visto ninguna prueba porque todas las de un host lento, y los 19.500 recorridos al azar de la primera parte, usaban listas sin mínimo de filas, que nunca muestran una que el host no tenga.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/late-echo.spec.ts :: keeps what was typed in a row added to 1 the host had none of</code>, <code>… to 3 …</code>, <code>keeps what was typed in a second field of a row the host had none of</code>, <code>keeps a row added while the host fills in one it had nothing in</code> y <code>keeps what was typed again after rows were added and removed</code>. Las cinco fallan en <code>main</code>. Que las filas que el host sí da por su cuenta sigan entrando lo cuida <code>tests/e2e/list-host-rows.spec.ts :: come on screen after a row added to a list the host emptied</code>. Y en <code>tests/unit/late-echo.spec.ts</code>, <code>leaves out the rows a host only makes to answer for a field</code> y <code>goes on from where the host is by the time it is told of more</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>10 roturas a mano: contar solo las filas con algo, olvidar dónde iba el host al decirle otra cosa, y cada condición con que se reconoce una fila hecha para un campo. Cuatro no las notaba ninguna prueba de navegador y ahora tienen su caso. Las 10 las nota alguna.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Cuando la última fila que entrega el host solo está ahí para un campo que se le dijo antes que la lista, la lista se lee como él la tenía (<code>withoutMadeRows</code>). Y un campo de una fila que el host todavía no tiene se anota sin nada, así que nombrarlo al armar la fila no dice nada nuevo (<code>readHeld</code>).</p>',
        },
      ],
    },
    {
      code: 'HUE-05',
      title:
        'La prueba de que un campo muestra su valor desde el primer dibujado pasaba aunque se dibujara en blanco',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>tests/e2e/initial-value.spec.ts :: shows the value it is given and nothing before it</code>, que cuida BUG-DV7.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El formulario de la prueba tenía un campo de fecha. Con uno, todo el formulario se dibuja otra vez antes de que la página se entere, y lo que mostró primero nunca se registra. Quitando la corrección de BUG-DV7 la prueba seguía pasando sobre una compilación de producción.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>La prueba usa un formulario sin fecha, y ahora falla si se quita la corrección de BUG-DV7. Del HTML de una fecha se ocupa <code>tests/e2e/server-entry.spec.ts</code>.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV5',
      title:
        'En desarrollo, un campo sin keepValue pierde al aparecer lo que una regla o un agente escribió en él',
      sev: 'optim',
      sevNote: 'solo con StrictMode, como en next dev; en producción está bien',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-default',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input.ts</code>: el desmontaje de un campo sin <code>keepValue</code> borra su valor. En desarrollo, StrictMode corre los efectos de cada componente, su limpieza y los efectos otra vez, así que ese borrado cae en medio del montaje. Lo que daban el host o <code>defaultValue</code> se volvía a poner; lo que escribió una regla no.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una regla que escribe en un campo oculto y lo muestra lo deja en blanco, en <code>/</code> y en <code>/reactive</code>. Una lista de un solo campo a la que una regla asigna dos filas en un formulario que guarda sus valores muestra dos filas vacías. Medido en 0.1.9 con <code>next dev</code> (Chromium); con <code>next start</code> los dos casos salen bien. Con BUG-DV6 corregido, la pérdida llegaba también a las filas de un host que las devuelve, y eso lo delató: fallaban 5 pruebas de la suite en desarrollo.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/default-value.spec.ts :: should stay empty when a rule empties it, as it shows it</code>, que esquivaba el defecto con <code>keepValue</code> y ya no, y <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: keep their values in a list of a single field</code>. Sin la corrección fallan en Chromium, que es donde CI corre <code>next dev</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El campo recuerda lo que tenía cuando React bajó sus efectos y, si vuelve el mismo y no guarda nada, lo recupera antes de mirar al host (<code>packages/luna-react/src/client/hook/use-value.ts</code>). Uno nuevo, como el que una regla muestra otra vez, empieza de cero como antes.</p>',
        },
      ],
    },
    {
      code: 'AG-02',
      title:
        'En un equipo muy lento, un _fill responde antes de que el formulario termine de dibujar lo que escribió, y el _read que sigue lee a medias',
      sev: 'mejora',
      sevNote: 'solo si dibujar tarda más de 50 ms',
      cat: 'agentes',
      st: 'pendiente',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/agent-host.ts</code>, <code>settle</code>: da el formulario por quieto cuando nada de lo que guarda cambió en un paso de 50 ms (<code>SETTLE_STEP</code>). Entre que se entregan las filas a una lista y React las dibuja no cambia nada, y sus reglas todavía no han corrido.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Un <code>_fill</code> con dos filas, y en la segunda un valor que muestra un campo y oculta otro: la respuesta llega antes de que la regla corra, y el <code>_read</code> siguiente dice que el campo que debía mostrarse sigue oculto y no trae su valor. Encontrado porque <code>tests/e2e/agent-tools.spec.ts :: should read a row's hidden fields as hidden, under their route</code> falló una vez en Firefox con el equipo cargado.</p>",
        },
        {
          label: 'Evidencia',
          html: '<p>El caso de esa prueba, en Chromium con el procesador de la pestaña frenado: sin freno 0 de 12, con freno 4 0 de 60, con freno 10 falla 12 de 30 en 0.1.9 y 16 de 30 en esta rama. No lo trae este arreglo.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que <code>settle</code> no cuente un paso como quieto mientras una lista tiene filas por dibujar o un campo escrito todavía no corre sus reglas, que es lo que <code>isDrawing</code> ya sabe del primer caso. En un cambio aparte.</p>',
        },
      ],
    },
    {
      code: 'C-DV1',
      title:
        'Un texto vacío que el host guardó muestra el valor inicial al volver a abrir el formulario',
      sev: 'mejora',
      sevNote: 'estaba documentado así; se decidió cambiarlo',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>takeFromHost</code>, y <code>packages/luna-react/src/server/component/input.tsx</code>. Estaba descrito en <code>docs/fields/input.md</code> y fijado por un caso de <code>tests/e2e/empty-value.spec.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>La persona vacía un campo con <code>defaultValue</code>, el host guarda <code>''</code> y, al abrir de nuevo, el campo muestra otra vez el valor inicial. Desde 0.1.8, <code>onlyIfTargetEmpty</code> trata ese mismo <code>''</code> como una respuesta y no lo rellena.</p>",
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/empty-value.spec.ts :: should leave a field of any type empty but one with only a yes and a no</code> y <code>should open a field with a default as &quot;&quot; when the host holds an empty text</code>, <code>tests/e2e/initial-value.spec.ts :: shows the value it is given and nothing before it</code>, <code>tests/e2e/server-entry.spec.ts :: should render the default of a field only without a value from the host</code>, <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: hold &quot;&quot; for a key the rule gives empty</code> y <code>tests/unit/helper/input.spec.ts :: should take an empty text for an answer, and no value for none</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>6 roturas a mano: tomar otra vez el valor inicial con un texto vacío (en el campo, en el HTML del servidor y en las filas que asigna una regla), dejar sin el suyo a una casilla o a un Sí/No, y tomar <code>null</code> como respuesta. Las 6 las nota alguna prueba de navegador.</p>',
        },
        {
          label: 'Corrección',
          html: "<p>Un <code>''</code> es lo que alguien dejó ahí (<code>isAnswered</code>, en <code>packages/luna-core/src/helper/input.ts</code>). El valor inicial queda para una clave que falta o que vale <code>undefined</code> o <code>null</code>, en el navegador, en el servidor y en las filas que asigna una regla o un agente. Una casilla, un interruptor y un Sí/No no tienen estado vacío y siguen tomando el suyo. <b>Lo nota un host que empieza o limpia sus campos con <code>''</code>:</b> ya no recibe el valor inicial.</p>",
        },
      ],
    },
    {
      code: 'C-DV2',
      title:
        'Al abrir un formulario con datos guardados, una regla value sin onlyIfTargetEmpty los reemplaza',
      sev: 'mejora',
      sevNote: 'estaba documentado así; se decidió cambiarlo',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, el manejo de <code>value</code>. Descrito en <code>docs/events/change.md</code>, «When a change event runs at mount».</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La persona elige un país, la regla pone la moneda y ella la cambia por otra. Al volver a abrir, la regla corre de nuevo y repone la suya. Con un host que contesta ya era así; con uno que no, lo guardado quedaba en pantalla por llegar tarde (BUG-DV8), y desde la primera parte también ganaba la regla. <code>onlyIfTargetEmpty</code> lo evitaba, si quien arma el formulario se acordaba de ponerlo.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Formularios al azar con campos, reglas <code>value</code> y listas, cada uno abierto con seis clases de host: uno que nunca contesta, uno que contesta, uno que guarda las listas enteras, uno que nombra todos los campos, uno que todavía no ha contestado y uno que no escucha.</p><div class="table-wrap"><table><thead><tr><th>Se pierde algo guardado</th><th><code>main</code></th><th>Esta rama</th></tr></thead><tbody><tr><td>Abiertos con los datos, 340 formularios</td><td>250</td><td>2</td></tr><tr><td>Los datos llegan después de abrir, 300 formularios</td><td>191</td><td>46</td></tr></tbody></table></div><p>Los 2 de la primera fila son el límite de abajo. De los 46 de la segunda, con un host que guarda las listas enteras queda 1 y con uno que no escucha 4, por el mismo límite. Los demás son de un host que guarda cada campo por su nombre y además la lista, y al entregar otras filas se contradice él mismo; o de uno que todavía no ha contestado y entrega algo igual a lo que el formulario ya le había dicho.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/initial-value-events.spec.ts</code>, grupo «Value events as a form opens»: lo guardado se queda con cinco hosts, y cuando llega después de abrir; una regla escribe sobre lo que otra escribió, también en las filas de una lista; una lista guardada con filas, con un solo campo y sin filas, o sin ninguna; una lista dentro de una fila; lo que el host deja sin nombrar, nombra sin valor o guarda como <code>null</code> se rellena. Y <code>tests/unit/host-value-store.spec.ts :: knows who gave what the host holds until it holds something else</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>21 roturas a mano: que la regla no mire lo respondido, al abrir o cuando el host entrega datos; a nombre de quién se anota cada valor (regla, persona, agente, host o nadie) y hasta cuándo vale; y qué cuenta como respuesta en un campo y en una lista. Las pruebas de navegador notan 20, cinco de ellas con un caso que hubo que escribir: el host que guarda un texto vacío sin clave, el que no escucha, el que cambia lo que una regla había escrito, y la persona o el agente que agrega la primera fila de una lista cuya propia regla escribe en ella. La otra no cambia nada que se pueda ver: anota a nombre de una persona, y no del host, lo que él entrega en una fila, y en un campo las dos cuentan igual.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Una regla que corre porque el formulario abre, o porque el host entrega datos, no escribe donde alguien respondió: el host, una persona o un agente. Un valor inicial no es respuesta de nadie, y tampoco lo que otra regla escribió. El formulario ya anotaba lo que le dice al host de cada campo; ahora anota también quién lo dio (<code>readGiven</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>), así que no hace falta otro átomo. Una lista se mira entera. A cambio, un valor calculado que quedó viejo en el host no se recalcula al abrir, y una lista que el host guarda vacía ya no se llena sola.</p>',
        },
        {
          label: 'Límite',
          html: '<p>Una lista con un mínimo de una fila que el host guarda sin ninguna muestra una en blanco. Si una regla de esa misma fila escribe en ella, otra regla todavía le puede dar filas: ya no se distingue de una lista que solo han llenado las reglas.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV14',
      title:
        'Una fecha con hora de context escrita con el filtro date es otro día en el servidor que en el navegador, y React descarta el HTML',
      sev: 'mejora',
      sevNote: 'solo con el servidor en otra zona horaria',
      cat: 'errores',
      st: 'pendiente',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/format.ts</code>, el filtro <code>date</code>: escribe con la zona del equipo que dibuja.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con <code>context.at</code> en <code>2026-10-06T02:30:00Z</code> y una descripción o una etiqueta con <code>{context.at | date:long}</code>, un servidor en UTC escribe el 6 y un navegador en Bogotá el 5. React avisa que no coinciden y dibuja todo el formulario otra vez. En 0.1.9 pasa igual. Una descripción con la fecha del propio campo no pasa por aquí: espera al navegador (BUG-DV7).</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que el host diga la zona, como ya dice la hora con <code>context.now</code>, y que el filtro escriba con ella en los dos lados. Mientras tanto <code>docs/interpolation/format-filters.md</code> dice que se pase el día solo.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV18',
      title:
        'Reglas que se llaman en círculo a través de las filas de una lista no se detienen: con una sola letra la página deja de responder',
      sev: 'mejora',
      sevNote: 'bloquea la página, pero solo con reglas escritas en círculo',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-replayed-change-events.ts</code>: los campos de una fila nueva empiezan su propia cadena, con solo su nombre en <code>visited</code>. <code>ruleCauseAtom</code> les dice quién originó el cambio, pero no por qué campos ya pasó.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Una cadena que vuelve a un campo por el que ya pasó escribe en él y ahí termina. No si pasa por una fila nueva: con <code>a</code> que vacía la lista y copia en <code>b</code>, <code>b</code> que le da una fila con <code>'{value}!'</code>, y esa fila que copia en <code>a</code>, cada vuelta crea una fila nueva y vuelve a empezar. Empieza al escribir en otro campo que copia en <code>a</code>; escrita en <code>a</code> mismo, la letra da una vuelta y se detiene.</p>",
        },
        {
          label: 'Evidencia',
          html: '<p>Avisos al host después de escribir una sola letra, en Chromium:</p><div class="table-wrap"><table><thead><tr><th>Versión</th><th>0,5 s</th><th>1 s</th><th>1,5 s</th><th>2 s</th></tr></thead><tbody><tr><td>0.1.9</td><td>661</td><td>2956</td><td>5215</td><td>7391</td></tr><tr><td><code>main</code></td><td>622</td><td>2874</td><td>5288</td><td>7684</td></tr><tr><td>Esta rama</td><td>476</td><td>2719</td><td>5085</td><td>7472</td></tr></tbody></table></div><p>Con un texto fijo en lugar de <code>{value}!</code>, o sin vaciar la lista, se detiene.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que las filas nuevas sigan la cadena que las trajo, con los nombres por los que ya pasó: guardar <code>visited</code> junto a la causa en <code>ruleCauseAtom</code>. En un cambio aparte.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV19',
      title:
        'Las filas que una regla le da a una lista que no está en pantalla se pierden: al mostrarse aparece con las que tenía',
      sev: 'mejora',
      sevNote: 'solo si la regla escribe antes de que la lista se muestre',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, el manejo de <code>value</code>: reconoce una lista por <code>mountedListsAtom</code>, que solo nombra las que están en pantalla. Las filas para otra se guardan bajo su nombre como si fuera un campo, y la lista no lee ahí al aparecer.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una regla llena una lista oculta y otra la muestra: aparece con una fila en blanco. Una lista dentro de una fila que una regla acaba de dar, y que se muestra un momento después, se queda con las que trajo la fila aunque otra regla le haya dado otras. En 0.1.9 pasa igual.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Entregar las filas por <code>pendingListRowsAtom</code> también cuando el nombre es de una lista que no está en pantalla, para que las tome al mostrarse. Hace falta que el formulario sepa qué nombres son listas sin tenerlas dibujadas. En un cambio aparte.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV20',
      title:
        'Lo que una regla escribe en un campo oculto se pierde al mostrarlo si el host nombra todos los campos',
      sev: 'mejora',
      sevNote: 'solo con withDeclaredFields y nada guardado para el campo',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>reportTarget</code>: a un campo que no está en pantalla no se le conoce el tipo, así que al host no se le avisa lo que la regla escribió.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El host sigue nombrando el campo sin valor. Al mostrarse, el campo lee eso como la palabra del host y se vacía. Con un host que no lo nombra, lo escrito aparece. En 0.1.9 pasa igual.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Avisar al host también de lo que se escribe en un campo oculto, o que el campo, al mostrarse, prefiera lo que una regla escribió a un <code>undefined</code> del host. En un cambio aparte.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV24',
      title:
        'Al abrir, la regla de un select que espera sus opciones escribe sobre lo que otra regla escribió por un cambio de la persona',
      sev: 'mejora',
      sevNote: 'solo con opciones que tardan y dos reglas sobre el mismo campo',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, el manejo de <code>value</code>: lo que una regla escribió no es respuesta de nadie (C-DV2), aunque la haya puesto en marcha una persona.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un país guardado escribe su nombre en <code>slug</code> cuando llegan sus opciones. Mientras tanto la persona escribe «Bea» en <code>title</code>, cuya regla deja «Bea!» en <code>slug</code>. Al llegar las opciones queda «Colombia», lo más viejo de los dos. Con las opciones ya cargadas queda «Bea!».</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con 0.1.9, con <code>main</code> y con esta rama pasa igual: <b>ya estaba</b>.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Anotar, con quién dio cada valor, si la regla corrió por un cambio de alguien o porque el formulario abría, y que una regla de apertura respete lo primero. En un cambio aparte.</p>',
        },
      ],
    },
    {
      code: 'BUG-DV25',
      title:
        'Un selector que avisa «nada» con null vuelve a su valor inicial al abrir de nuevo el formulario, y un texto queda vacío',
      sev: 'mejora',
      sevNote: 'solo si el selector tiene valor inicial',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/emptied-picker',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>onValueChange</code>: el campo guarda un vacío y al host le avisa el <code>null</code> que dio el control.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>La persona vacía una zona horaria (<code>select/timezone</code>) con <code>defaultValue</code>. El host recibe <code>null</code>, lo guarda y, al abrir de nuevo, el campo muestra otra vez la zona inicial: <code>null</code> pide el valor inicial. Un texto vaciado se avisa como <code>''</code> y abre vacío (C-DV1).</p>",
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts</code>: <code>stays out of a picker that opened on its default when the form opens again</code> y <code>stays out of a picker that opened on a value of the host when the form opens again</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con 0.1.9 y con <code>main</code> fallan los 2 casos en los tres navegadores: al abrir de nuevo está otra vez el valor inicial.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>2 roturas a propósito y las 2 se notan: avisar lo que dio el control, y guardar y avisar <code>null</code>.</p>',
        },
        {
          label: 'Corrección',
          html: "<p>Al host se le avisa lo que el campo guarda, <code>''</code>, y no lo que dio el control. Es lo que <code>docs/setup.md</code> ya decía de cualquier campo que alguien vacía. Lo nota un host que esperaba <code>null</code> de un control suyo.</p>",
        },
      ],
    },

    {
      code: 'BUG-DV21',
      title:
        'Un control propio que repite un momento después lo que una regla o un agente le escribió pasa por un cambio de la persona',
      sev: 'mejora',
      sevNote: 'solo con un control que avisa por su cuenta lo que recibe',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>shouldSkipOnChange</code>. Mientras el control toma el valor, repetirlo no es un cambio (BUG-DV12). Después de eso solo se espera la repetición de lo que escribe el host, no la de lo que escribe una regla o un agente.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un editor que recibe «Bye» de una regla y lo avisa un momento más tarde hace que el host reciba el mismo valor otra vez, ahora como escrito por la persona. Si lo escribió un agente, además se pierde la marca de que lo llenó él.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/select-default-value-skip.spec.ts :: an editor that reports later on what a rule wrote in it changes nothing</code>, marcada como falla esperada.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con la librería de <code>main</code> falla igual: <b>ya estaba en 0.1.9</b>. Con lo que escribe el host sale bien en las dos.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que decir lo que el campo ya muestra no sea nunca un cambio, venga cuando venga. <code>docs/events/change.md</code> ya lo dice de un campo corriente. Quita además la marca que hoy espera la primera repetición. Cambia lo que ve un host cuando un control repite a propósito el mismo valor, y <code>transient</code> necesita una excepción, porque ahí elegir lo mismo otra vez sí cuenta: espera un sí.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-DV21).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita; falta la de un agente y la de <code>transient</code>.</li><li><b>Antes:</b> se espera una sola repetición, y solo la de lo que escribe el host.</li><li><b>Después:</b> se compara con lo que el campo muestra.</li><li><b>Mejora esperada:</b> el host solo oye cambios, y cada uno de quien lo hizo.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-DV22',
      title:
        'Cuando una regla oculta un campo y otra lo muestra en el mismo cambio, el campo queda en blanco y se avisa como borrado',
      sev: 'mejora',
      sevNote: 'solo con dos reglas sobre el mismo campo',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'analisis-valor-inicial-2026-12-23',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>clearTargets</code>. Cada regla corre por su cuenta: la que oculta borra y avisa antes de que corra la que muestra. Al abrir ya no pasa, porque ahí no se avisa y el host repite lo que tiene (BUG-DV11).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Por ejemplo, al deshacer: el host devuelve de una vez el valor de los dos campos que deciden. O cuando alguien escribe en un campo que oculta el tercero y llena el que lo muestra. El tercero nunca sale de la pantalla y aun así pierde lo que tenía, y un host que guarda solo lo pierde también. De una lista quedan sus filas en blanco, y el host, que la da por ida, se queda sin ninguna.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/hidden-clear.spec.ts :: keeps what one rule hides and another shows when the host writes both</code>, marcada como falla esperada.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con la librería de <code>main</code> falla igual, venga el cambio del host o de una persona: <b>ya estaba en 0.1.9</b>. Solo cambia la lista: ahí el host se quedaba con las mismas filas en blanco, y desde BUG-DV10 con ninguna.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Resolver primero qué campos quedan ocultos con todas las reglas que corren a la vez, y borrar y avisar solo esos.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-DV22).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita.</li><li><b>Antes:</b> cada regla borra lo que oculta en cuanto corre.</li><li><b>Después:</b> se borra lo que sigue oculto cuando corrieron todas.</li><li><b>Mejora esperada:</b> un campo que no sale de la pantalla no pierde lo que tiene.</li></ul>',
        },
      ],
    },
    {
      code: 'R-LV1',
      title:
        'Con condiciones en la vista previa de una lista, cada tecla escanea el registro entero una vez por fila: 300 ms por tecla con 1000 filas',
      sev: 'mejora',
      sevNote: 'medido: 294–307 ms por tecla con 1000 filas',
      cat: 'renders',
      st: 'corregido',
      stLabel: 'Corregido en claude/live-row-entries',
      audit: 'analisis-teclas-2026-12-18',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-live-item-value.ts</code>: <code>useLiveItemValue</code> suscribe cada fila con <code>selectAtom(valueAtom, pickRow(name), shallowEqual)</code>, y <code>pickRow</code> recorre todas las claves del registro buscando las de la fila. Lo usan <code>LivePreview</code> (<code>field-preview.tsx</code>) y <code>ConditionalPreviewLabel</code> (<code>field-list-preview-item.tsx</code>), solo cuando la vista previa tiene una condición <code>when</code>; el valor sirve solo para evaluar esas condiciones.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Cada escritura del registro, una tecla en cualquier campo, corre el selector de cada fila suscrita, y cada uno recorre todas las claves: el trabajo crece con filas × filas. Con un campo suelto y una lista de filas cerradas de 4 campos con una vista previa con condiciones (como <code>list-preview-conditional.spec.ts</code>), escribiendo en el campo suelto, producción con sondas, Chromium, con R-HE1 y R-VE1 aplicadas, carga 3,3–4,6: 2 escaneos por fila y tecla (60 con 30 filas, 400 con 200), igual con host controlado o no; ninguna fila se dibuja (<code>shallowEqual</code> corta antes). Tiempo por tecla, mediana de 3 corridas: 0,3 ms con 30 filas, 5,6–6,5 ms con 200, 294–307 ms con 1000; con host controlado y 1000 filas, 300 ms en la única corrida que terminó (otra quedó colgada 37 minutos y se detuvo, sin investigar).</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/render-budget.spec.ts :: live-row-keystroke</code>, con la sonda <code>liveScan</code> en el código viejo y <code>liveRow</code> en el nuevo: 60 escaneos por tecla con 30 filas sobre R-VE1, 0 con la corrección. <code>tests/e2e/list-preview-conditional.spec.ts :: label follows a condition on what is typed in the row</code> y <code>tag follows a condition on the row value as it is typed</code>, nuevas: ninguna prueba comprobaba que una etiqueta con <code>when</code> siguiera lo que se escribe en la fila, ni una condición que no nombra campo. Pasan antes y después de la corrección.</p>',
        },
        {
          label: 'Corrección',
          html:
            '<p>Cada fila lee solo las rutas que nombran sus condiciones (el campo de la condición, o <code>value</code> cuando no nombra ninguno), con las entradas compartidas de R-VE1 (<code>valueEntryAtom</code>), y sobre ellas pone el valor inicial de la fila como antes. Un átomo derivado por fila con condiciones, sobre esas entradas, en lugar de un <code>selectAtom</code> sobre el registro entero. Átomos de módulo: 14, sin cambio.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mediana por tecla (p90), 6 corridas</th><th>Con R-VE1</th><th>Con esta corrección</th></tr></thead><tbody><tr><td>Sin host controlado, 200 filas</td><td>4,9–5,1 ms (5,6–5,9)</td><td>0,3 ms (0,4–0,5)</td></tr><tr><td>Sin host controlado, 1000 filas</td><td>295–315 ms (299–321)</td><td>0,9–1,3 ms (1,6–4,0)</td></tr><tr><td>Controlado, 200 filas</td><td>5,2–5,9 ms (5,9–6,9)</td><td>0,6 ms (0,7–0,9)</td></tr><tr><td>Controlado, 1000 filas</td><td>295–320 ms (299–328)</td><td>1,9–3,0 ms (3,7–5,4)</td></tr></tbody></table></div>' +
            '<p>Producción, Chromium, escribiendo en el campo de arriba de la lista, dos pasadas de orden inverso; carga al empezar cada variante: 6,5 y 4,2 la base, 2,3 y 3,7 la corrección. Bundle: total 439,1 → 439,4 KiB de 450, principal en gzip 34,3 KiB, igual. <b>Mutaciones</b>: sin leer ninguna ruta, <code>list-badge-condition.spec.ts :: should show badge only when required is true</code> y el caso de la etiqueta; la etiqueta sin sus condiciones, el caso de la etiqueta; la ruta fuera de la fila, los mismos dos; sin la ruta <code>value</code>, el caso de la condición sobre <code>value</code>. Las dos primeras y la tercera, con la suite entera de Chromium; los casos nuevos, sobre sus dos archivos.</p>',
        },
      ],
    },
    {
      code: 'R-VE1',
      title:
        'Cada tecla recalcula la entrada de valor de todos los campos montados, con cualquier host: el mismo costo que R-HE1 en el almacén de valores',
      sev: 'optim',
      sevNote: 'medido: 401 recálculos por tecla con 200 filas',
      cat: 'renders',
      st: 'corregido',
      stLabel: 'Corregido en claude/value-entry-dispatch',
      audit: 'analisis-teclas-2026-12-18',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/store-helper.ts</code>: <code>createEntryAtom(base, name)</code> deriva <code>get(base)[name]</code> del registro entero. <code>useEntryAtom</code> crea uno por lector: <code>useValue</code> y <code>useResolvedValue</code> sobre <code>valueAtom</code>, <code>Field</code> y <code>FieldDescription</code> sobre <code>fieldStateAtom</code>, <code>Field</code> sobre <code>inputErrorAtom</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Cada tecla escribe <code>valueAtom</code>, y Jotai recalcula todas las entradas suscritas a él, aunque solo cambió una clave. Con la corrección de R-HE1 aplicada, contado con una sonda temporal en la función de lectura, producción con sondas, Chromium: 61 por tecla con 30 filas, 401 con 200 (una por campo montado), igual con host controlado o no y escribiendo dentro o fuera de la lista; 1401 con una lista de vista previa de 200 filas, que lee cada valor de la vista previa. En el perfil de CPU sin host controlado, 1000 filas, <code>next dev</code>, 150 teclas, carga 3,5: 4,0 ms ocupados por tecla, de los que unos 2,5 ms son la contabilidad interna de Jotai (<code>readAtomState</code>, <code>recomputeInvalidatedAtoms</code>, <code>getter</code>, <code>setter</code>, <code>invalidateDependents</code>). Lo mismo pasa con <code>fieldStateAtom</code> e <code>inputErrorAtom</code> en cada evento de estado o validación, y dos lectores del mismo nombre (<code>Field</code> y <code>FieldDescription</code>) recalculan cada uno su propio derivado.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/render-budget.spec.ts :: value-entry-keystroke</code> y <code>value-entry-preview-keystroke</code>, con la sonda <code>valueEntry</code> de <code>benchmark/render/probes.ts</code> en el código viejo y en el nuevo: 61 y 141 entradas por tecla en <code>main</code>, 1 y 1 con la corrección. <code>tests/unit/store-helper.spec.ts :: createAtomStore — shared entries</code>, seis casos.</p>',
        },
        {
          label: 'Corrección',
          html:
            '<p><code>createAtomStore</code> da, además del registro, <code>entry(store, name)</code>: una entrada por nombre y formulario, compartida por sus lectores (<code>useSharedEntryAtom</code>) y soltada con el último. Cada escritura del registro pone solo las entradas cuyo valor cambió; la entrada escribe a través del registro. Lee solo lo que el registro tiene bajo el nombre, no lo heredado, y guarda el valor en una caja, para que una función sea un valor y no la lectura del átomo. Quien solo escribe sigue con <code>useEntryAtom</code>. Átomos de módulo: 14, sin cambio; los derivados por lector pasan a una caja y una entrada por nombre, y <code>Field</code> y <code>FieldDescription</code> comparten la del mismo nombre.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mediana por tecla (p90), 6 corridas</th><th>Con R-HE1</th><th>Con esta corrección</th></tr></thead><tbody><tr><td>Sin host controlado, 200 filas</td><td>0,5–0,8 ms (0,6–0,9)</td><td>0,2–0,3 ms (0,2–0,4)</td></tr><tr><td>Sin host controlado, 1000 filas</td><td>1,9–2,0 ms (4,8–5,6)</td><td>0,5 ms (0,5–0,7)</td></tr><tr><td>Controlado, 200 filas</td><td>0,7–0,8 ms (0,9–1,6)</td><td>0,4–0,6 ms (0,5–0,7)</td></tr><tr><td>Controlado, 1000 filas</td><td>2,6–3,1 ms (5,6–6,3)</td><td>1,2–1,4 ms (4,0–4,6)</td></tr></tbody></table></div>' +
            '<p>Producción, Chromium, escribiendo fuera de la lista, dos pasadas de orden inverso, carga 7,1–11,5 (las dos variantes con la misma carga). <b>Mutaciones</b>, cada una con las unitarias y la suite de Chromium: sin poner las entradas, 3 unitarias y más de 10 e2e; poner en cada escritura, los dos presupuestos; un mapa para todos los formularios, 1 unitaria y 8 e2e de formularios que empiezan de nuevo; sin leer al montarse, 1 unitaria y <code>keep-value-state.spec.ts :: keeps the state of a custom input through a hide, alone in a section that hides with it</code>; leer lo heredado, 1 unitaria (y la primera versión, que lo hacía, rompió <code>form-action.spec.ts :: should validate and submit a field named after an object member</code>); sin la caja, 5 unitarias y buena parte de las e2e.</p>',
        },
      ],
    },
    {
      code: 'FLK-03',
      title:
        'Una marca de agente en una fila de lista no apareció una vez en la suite completa de Chromium, con carga',
      sev: 'optim',
      sevNote: '1 de unas 435 ejecuciones del escenario; sin reproducir',
      cat: 'pruebas',
      st: 'investigar',
      stLabel:
        'No reproducido en unas 435 ejecuciones; se retoma si vuelve a fallar',
      audit: 'analisis-teclas-2026-12-18',
      sections: [
        {
          label: 'Dónde',
          html: "<p><code>tests/e2e/agent-tools.spec.ts:569</code>: <code>await expect(fieldOf('Note')).toHaveAttribute('data-agent-filled')</code>, después de que <code>preview_fill</code> llena la primera fila de <code>lines</code> en <code>/reactive</code>. La marca la pone <code>filled</code> en <code>showAgent</code> (<code>packages/luna-react/src/client/lib/agent-host.ts</code>), una sola vez, al terminar la llamada.</p>",
        },
        {
          label: 'Qué pasa',
          html:
            '<p>Con la corrección de R-HE1 y la caja de su valor, producción con sondas, Chromium, 4 workers, <code>--retries=0</code>: falló 1 vez en la primera corrida completa (839 casos, carga 4,1 al empezar y 7,5 al terminar), con «attribute not present» a los 15 s y el campo presente con <code>data-field-name="lines.0.note"</code>. La marca no llegó tarde: no llegó. La traza se perdió al limpiarse la carpeta de salida.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Ejecuciones del escenario</th><th>Veces</th><th>Fallos</th></tr></thead><tbody><tr><td>Suite completa de Chromium con el caso, con R-HE1 (y R-VE1 en 6 de ellas)</td><td>9</td><td>1</td></tr><tr><td>El caso solo (30) o en su spec con <code>--repeat-each=8</code> (16), con R-HE1</td><td>46</td><td>0</td></tr><tr><td>El caso en su spec, sobre <code>main</code></td><td>16</td><td>0</td></tr><tr><td>Copia instrumentada sola: CPU ×1, ×4 y ×6 con 4 workers, ×4 con 8, ×1 con 12; carga hasta 17</td><td>320</td><td>0</td></tr><tr><td>Copia instrumentada ×10 dentro de 3 suites completas</td><td>30</td><td>0</td></tr></tbody></table></div>' +
            '<p>La copia instrumentada registra con un <code>MutationObserver</code> cada alta y baja de los campos de <code>lines</code> y cada cambio de la marca. En las 350 que pasaron, la secuencia es siempre la misma: la fila ya existe antes del llenado (la lista empieza con una), la marca se pone una vez a unos 108 ms de empezar la llamada y nunca se quita, y ningún campo de la fila se monta de nuevo. <b>Descartado:</b> que la fila llegue después de la marca; que React dibuje el campo otra vez sin el atributo; un cambio de la persona que no hubo (<code>Expression</code> escribe con <code>textContent</code>, que no dispara <code>input</code>, y los únicos <code>touch</code> son el cambio de un campo y agregar o quitar una fila). <b>Abierto:</b> <code>filled</code> no reintenta, así que basta con que una de sus condiciones falle en ese instante para que la marca no aparezca nunca: el <code>formRef</code>, la lista en <code>mountedListsAtom</code> para traducir <code>lines.0.note</code> a su id, o <code>lines</code> en <code>changed</code> (que <code>isChanged</code> no lo dé por cambiado). No se sabe cuál, ni si la corrección de R-HE1 tiene que ver: sobre <code>main</code> hay muy pocas ejecuciones para comparar.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/agent-tools.spec.ts :: should mark the field of a custom type with no name in the page</code>. La copia instrumentada vive en el scratchpad de la sesión, no en el repositorio.</p>',
        },
        {
          label: 'Evidencia',
          audit: 'analisis-teclas-2026-12-18',
          html:
            '<p>Segunda ronda, con R-HE1, R-VE1 y R-LV1 aplicadas: la librería registró en la página, en cada llamada, qué decidió la llamada (<code>moved</code>, <code>changed</code> e <code>isChanged</code> por nombre) y qué vio <code>filled</code> (el formulario, la cancelación, la lista traducida, los campos encontrados y sus ids), y cada vez que la marca se quitó; el caso guardaba ese registro si fallaba. 14 suites completas de Chromium, producción con sondas, 4 workers, <code>--retries=0</code>, carga 1,8–17,0: 844 de 844 en cada una, el caso no falló y no hubo registro que leer.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Ejecuciones del caso, en total</th><th>Veces</th><th>Fallos</th></tr></thead><tbody><tr><td>Suites completas de Chromium</td><td>23</td><td>1</td></tr><tr><td>El caso solo o en su spec, con R-HE1 y sobre <code>main</code></td><td>62</td><td>0</td></tr><tr><td>Copia instrumentada, CPU hasta ×6, hasta 12 workers, sola y dentro de suites</td><td>350</td><td>0</td></tr></tbody></table></div>' +
            "<p>El único fallo está en el log de esa suite: «attribute not present» a los 15 s, con el campo <code>lines.0.note</code> en la página. La causa no se conoce. Siete salidas dejan el campo sin marca, todas dependientes del instante, y leyendo el código no se puede decir cuál fue: en <code>filled</code>, sin formulario o con la llamada cancelada, <code>lines</code> sin traducir a su posición, el campo sin encontrar en la página, su nombre sin traducir a su id, o la marca puesta y quitada por un cambio en <code>touchedAtom</code>; en la llamada (<code>agent-tools.ts</code>), <code>lines</code> fuera de <code>moved</code> porque antes y después dan igual, o <code>isChanged('lines')</code> verdadero por un cambio sin informar bajo la lista. Descartado además, leyendo el componente: <code>Expression</code> avisa un cambio solo con un <code>input</code> real.</p>",
        },
        {
          label: 'Plan de corrección',
          audit: 'analisis-teclas-2026-12-18',
          html: '<p>No se cambia código sin la causa: que <code>filled</code> volviera a intentar cuando aparece el campo cubre solo tres de las siete salidas. Si vuelve a fallar, en CI o en local: registrar en la página lo mismo que en la segunda ronda, guardarlo cuando el caso falla y correr suites completas de Chromium hasta atraparlo; con la salida que falló, corregir esa.</p>',
        },
      ],
    },
    {
      code: 'R-HE1',
      title:
        'Cada escritura de un host controlado recalcula la entrada de todos los campos montados: una tecla cuesta más cuanto más grande es el formulario',
      sev: 'optim',
      sevNote: 'medido: 7–9 ms por tecla con 1000 filas',
      cat: 'renders',
      st: 'corregido',
      stLabel: 'Corregido en claude/host-entry-dispatch',
      audit: 'analisis-teclas-2026-12-18',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/host-value-store.ts</code>: <code>hostEntryAtom(name)</code> era un átomo derivado de <code>hostValueAtom</code>, el registro entero, uno por cada campo montado (<code>useHostEntry</code>) y por cada lista (<code>useHostRows</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un host controlado devuelve su registro con cada tecla. Jotai invalidaba y recalculaba los N átomos derivados, y cada uno recorría su ruta con <code>resolveEntry</code>, aunque solo hubiera cambiado un campo: 62 por tecla con 30 filas, 402 con 200 (2 por fila más 2), con un host plano o anidado y escribiendo dentro o fuera de la lista; 0 con un host no controlado. En el perfil de CPU con 200 filas, la contabilidad de Jotai (<code>readAtomState</code>, <code>recomputeInvalidatedAtoms</code>, <code>getter</code>) y <code>resolveEntry</code> eran lo más pesado de la tecla. La documentación de Jotai recomienda lo contrario para un objeto grande leído por partes: un átomo por parte («split your data into atomic parts», guía de rendimiento; receta de objetos grandes; átomos dentro de un átomo).</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/render-budget.spec.ts :: host-entry-keystroke</code> y <code>host-entry-row-keystroke</code>, con la sonda <code>hostEntry</code> de <code>benchmark/render/probes.ts</code> en el código viejo y en el nuevo: 62 y 62 en <code>main</code>, 1 y 2 con la corrección.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Cada nombre tiene un átomo primitivo propio por formulario, compartido por sus lectores y soltado cuando el último se desmonta. Cuando el host escribe, se compara el registro anterior con el nuevo por identidad, bajando solo por las ramas que cambiaron, y se escriben solo los átomos de esos nombres; una clave plana igual a la ruta, que gana por diseño, se compara por su nombre. El paso del recorrido es <code>stepEntry</code>, sacado de <code>resolveEntry</code> en <code>luna-core</code>, para que las reglas vivan en un solo lugar. Un primer prototipo con oyentes propios y <code>useSyncExternalStore</code> rendía igual o peor (con carga 19–25: 6,1–8,5 ms con 1000 filas frente a 5,2–5,9) y agregaba un segundo mecanismo de suscripción; se descartó. Átomos de módulo: 14, sin cambio; desaparecen los derivados por campo (2·filas + 2).</p><p><b>Mutaciones</b>, cada una con la suite de Chromium: sin bajar por las ramas, sin claves planas o sin el nodo mismo rompen varias pruebas y el presupuesto de la fila; un árbol para todos los formularios rompe dos casos de <code>agent-tools.spec.ts</code> (el formulario que empieza de nuevo); no leer el registro al montarse rompe <code>list-nested-keep-value.spec.ts :: as it would have on screen, after the host puts back its own rows</code>; colgar el átomo del nodo que se podó rompe <code>empty-value.spec.ts :: should keep a row empty when a row above it is removed</code>, un fallo que tuvo la primera versión de la corrección y que esa prueba atrapó.</p><p><b>Un valor que es una función.</b> La primera versión guardaba el valor del host tal cual en el átomo. Jotai toma una función como la lectura de un átomo, o como una actualización: con un host que escribe una función como valor de <code>plain</code> en <code>/reactive</code>, la corrección la llamaba (<code>called: 1</code>) y el campo mostraba lo que devolvía, donde <code>main</code> la tenía como valor sin llamarla. Cada entrada guarda ahora su valor en una caja, nueva solo cuando el valor cambia. Prueba: <code>tests/unit/host-value-store.spec.ts :: holds a function the host hands over as a value, without calling it</code>, que falla sin la caja.</p>',
        },
      ],
    },
    {
      code: 'BUG-VC1',
      title:
        'En un formulario no controlado, las filas que asigna una regla value pierden su valor después de la primera: muestran y envían el valor por defecto del campo',
      sev: 'mejora',
      sevNote: 'el formulario envía un valor que nadie eligió; viene de main',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/uncontrolled-rows-transient',
      audit: 'audit-2026-12-18-stack',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>onEntryChange</code>: al montarse, un campo que el host no nombra toma su <code>defaultValue</code> sin mirar lo que el formulario ya guarda para él. Pasa con una lista que recibe sus filas de una regla <code>value</code> (<code>{rows}</code>) en un host que no devuelve <code>value</code> (<code>/</code>), cuando un campo de la fila tiene <code>defaultValue</code>. La fila 0 conserva lo asignado; desde la fila 1, el campo muestra su <code>defaultValue</code>. Sin <code>defaultValue</code>, las filas conservan lo asignado. En <code>/reactive</code> el host devuelve <code>value</code> y lo restaura, pero el campo pasa un instante por el valor por defecto.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Una regla asigna <code>[{ kind: 'first', detail: 'One' }, { kind: 'second', detail: 'Two' }]</code> a una lista vacía cuyo <code>kind</code> tiene <code>defaultValue: 'auto'</code>. La pantalla muestra <code>first</code> y <code>auto</code>, y el envío lleva <code>{ \"kind\": \"auto\", \"detail\": \"Two\" }</code>: el valor que dio la regla se pierde sin aviso. Con tres filas, la 1 y la 2 muestran <code>auto</code>. Igual en <code>main</code> (<code>eedd50c</code>) y en las ramas, en Chromium y Firefox, y en WebKit con la prueba.</p>",
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-rule-rows-uncontrolled.spec.ts</code>: <code>keep their values when the form holds them itself</code> y <code>send the values they were given</code> en <code>/</code>; <code>keep their values when the host feeds them back</code>, <code>take their default when the host empties one</code> y <code>take their default when the host leaves one out</code> en <code>/reactive</code>, los dos últimos con el host anidado. Antes de la corrección las dos primeras fallaban con <code>Received: "auto"</code> y con un envío sin <code>"kind": "second"</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Un registro temporal en <code>onEntryChange</code> mostró la causa: la fila 0 ya existía vacía y sobrevive a la asignación, y el campo de la fila 1, nuevo, se monta con <code>second</code> en el almacén y <code>found: false</code>, y aplicaba <code>auto</code>. Ahora el campo recuerda lo que el formulario guardaba al montarse (<code>heldOnMount</code>) y, mientras el host no lo haya nombrado nunca (<code>namedRef</code>), no lo cambia por su <code>defaultValue</code>. Un host que ya lo nombró decide, y una clave que vacía o deja fuera trae el valor por defecto, como en <code>main</code> (medido con el host anidado de <code>/reactive</code>, en Chromium y Firefox: <code>auto</code> en los dos casos). 0 átomos nuevos. <b>Antes:</b> <code>auto</code> en las filas 1 en adelante. <b>Después:</b> cada fila muestra y envía lo que dio la regla. <b>Mutaciones:</b> sin la guarda fallan los dos casos de <code>/</code>; sin <code>namedRef</code> fallan los dos casos del host que vacía o deja fuera la clave; con <code>!found</code> en vez de <code>namedRef</code> falla el de la clave que falta. Documentado en <code>docs/fields/input.md</code> y en el CHANGELOG.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p>Fase 2 (valores que se pierden o se falsean). <b>Crear primero:</b> la prueba de arriba, que ya existe. Ubicar dónde una fila nueva de un host no controlado toma su valor inicial: todo indica que lee el registro del host, que no tiene esa fila, y cae al <code>defaultValue</code> en vez de lo que dejó la asignación. <b>Antes:</b> <code>auto</code> en las filas 1 en adelante. <b>Después:</b> cada fila muestra y envía lo que dio la regla, en los dos hosts. <b>Mejora esperada:</b> ningún valor asignado por una regla se reemplaza por el de por defecto.</p>',
        },
      ],
    },
    {
      code: 'BUG-05',
      title:
        'Una regla value que escribe en un campo hace correr las reglas de ese campo solo la primera vez: después, el formulario muestra y envía lo que esas reglas ocultan',
      sev: 'mejora',
      sevNote: 'el formulario envía un valor que su propia regla oculta',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en #225',
      audit: 'audit-2026-12-18',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-replayed-change-events.ts</code>: las reglas de un campo corren sin un cambio propio solo al montar, una vez (<code>replayedRef</code>), y después solo las de <code>state</code>, cuando el host pone un valor (<code>takeHostChange</code>). Lo que escribe una regla <code>value</code> (<code>applyAutoFill</code> en <code>use-input-core.ts</code>) no hace correr las reglas del campo destino. La primera vez corren de rebote: el valor nuevo dispara la corrida de montaje que el campo tenía pendiente. Un campo que ya la hizo, por ejemplo porque alguien lo eligió a mano, no corre nada.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un formulario con tres campos: <code>template</code> tiene una regla <code>value</code> que copia a <code>kind</code> el tipo de la opción elegida, y <code>kind</code> tiene una regla <code>state</code> que oculta y vacía <code>body</code> cuando vale <code>hidden</code>.</p><ul><li>Sin tocar <code>kind</code>, elegir la plantilla «Without body» pone <code>kind</code> en <code>hidden</code> y <code>body</code> se oculta y se vacía.</li><li>Con <code>kind</code> elegido antes a mano, la misma plantilla pone <code>kind</code> en <code>hidden</code>, pero <code>body</code> sigue en pantalla con su texto.</li></ul>',
        },
        {
          label: 'Riesgo',
          html: '<p>En el segundo caso el formulario envía <code>{ "template": "without", "kind": "hidden", "body": "Hello, this is the body" }</code>: un valor que su propia regla debía quitar. Lo mismo pasaría con cualquier regla que encadene <code>value</code> y <code>state</code>; depende de la historia del campo, no de su valor. Medido con host controlado; con un host que no guarda los valores no se midió.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/value-event-target-rules.spec.ts</code>. Antes de la corrección, el segundo caso fallaba en Chromium, Firefox y WebKit en <code>toBeHidden</code> sobre <code>body</code> (recibía <code>visible</code>). Con la corrección pasa, junto con cuatro casos nuevos: el select que copia su etiqueta, el select con opciones remotas que espera a que lleguen, la fila que sobrevive a una asignación y el ciclo entre dos campos. Cada uno falla al romper a propósito la parte de la corrección que prueba.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Opción A: un campo que escribe una regla <code>value</code> corre todas sus reglas de <code>change</code>, como un cambio propio, en la tarea siguiente (<code>runRules</code> en el handle de cada campo, llamado desde <code>applyAutoFill</code>). Un select con opciones remotas espera a que lleguen. Las filas que sobreviven a una asignación corren las reglas de los campos cuyo valor cambió. La cadena lleva los campos visitados (<code>RuleChain</code>): un campo por el que ya pasó se escribe y no sigue.</p><p>Medido antes de elegir, con la suite e2e completa en Chromium: C (no correr nunca) rompe el primer caso; B (solo <code>state</code>) pasa la suite, pero deja mal las cadenas de <code>value</code>; A sin guarda entra en un ciclo sin fin entre dos campos que se escriben (749 escrituras en 4 s).</p>',
        },
      ],
    },
    {
      code: 'C-VC1',
      title:
        'El CHANGELOG de 0.1.8 presenta ValueChange como unión bajo Added, sin avisar que el código que construye o copia uno deja de compilar',
      sev: 'mejora',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en claude/value-change-cause (9b1983c)',
      audit: 'audit-2026-12-18-stack',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/CHANGELOG.md</code>, sección <code>0.1.8</code>, <code>### Added</code>, el párrafo que empieza en <code>ValueChange</code> is now a union on <code>source</code>. El cambio está en <code>packages/luna-react/src/type.ts</code> (<code>ValueChange = {name, value} &amp; ValueOrigin</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Antes <code>source</code> era un <code>ValueSource</code> cualquiera. Ahora <code>source: 'event'</code> exige <code>cause</code>, y los otros no lo admiten. El CHANGELOG lo cuenta como algo agregado, pero un host que compila con <code>strict</code> se encuentra con dos errores TS2322 que nadie le anunció: construir un <code>ValueChange</code> con <code>source: 'event'</code> sin <code>cause</code> (un mock, una prueba) y copiar uno cambiándole el <code>source</code> por un <code>ValueSource</code> (<code>{ ...change, source }</code>). Leer un <code>ValueChange</code> sigue compilando. luna-flow no construye ni copia ninguno.</p>",
        },
        {
          label: 'Evidencia',
          html: "<p>Un archivo de prueba fuera del paquete, compilado con <code>tsc --noEmit --strict</code> contra <code>src/client/index.ts</code>: <code>const c: ValueChange = { name: 'a', source: 'event', value: 1 }</code> y <code>({ ...change, source })</code> con <code>source: ValueSource</code> dan TS2322; <code>change.source === 'event' ? change.cause.name : change.source</code> compila.</p>",
        },
        {
          label: 'Corrección',
          html: '<p>Commit <code>9b1983c</code> en <code>claude/value-change-cause</code>: el párrafo pasa a <code>### Changed</code> y nombra los dos usos que dejan de compilar y cómo quedan. Las dos formas de copiar que recomienda, <code>{ ...change, ...origin }</code> y <code>{ name, value, ...origin }</code> con <code>origin: ValueOrigin</code>, compilan con <code>tsc --strict</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p>Fase 3 (contrato y documentación). Mover el párrafo a <code>### Changed</code> y decir los dos casos que dejan de compilar y cómo quedan (<code>cause</code> para <code>event</code>; para copiar, <code>ValueOrigin</code> en vez de <code>ValueSource</code>). <b>Crear primero:</b> no hace falta prueba, es texto. <b>Antes:</b> el cambio de tipo aparece como agregado. <b>Después:</b> quien actualiza sabe qué tiene que tocar.</p>',
        },
      ],
    },
    {
      code: 'C-VC2',
      title:
        'Un campo transient, que según la documentación no guarda nada, se envía como cadena vacía bajo su nombre',
      sev: 'optim',
      sevNote: 'una clave vacía en el envío; viene de main',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en claude/uncontrolled-rows-transient',
      audit: 'audit-2026-12-18-stack',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/docs/events/change.md</code>, «Transient controls»: el control «keeps nothing: it is not stored», y sin <code>transient</code> su valor «ends up in the submitted form». El envío sale del <code>FormData</code> del DOM (<code>packages/luna-react/src/client/hook/use-form-action.ts</code>), y el control tiene <code>name</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un <code>input/text</code> o un <code>select</code> con <code>advanced.transient</code> se envía siempre como <code>"preset": ""</code>, se haya usado o no, en <code>/</code> y en <code>/reactive</code>, en <code>main</code> y en las ramas. El valor no se filtra, pero la clave sí: un host que guarda el envío tal cual guarda una clave que el formulario dice no tener.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/transient-submit.spec.ts</code>: <code>is left out of what the form submits</code> y <code>is left out of every row of a list</code>, esta con una fila quitada antes, para que la posición de cada fila no coincida con su id. Antes de la corrección las dos fallaban porque el envío contenía <code>"preset"</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Al enviar, <code>withoutTransient</code> quita del <code>FormData</code> cada campo registrado con <code>advanced.transient</code>, con su nombre traducido a la posición de su fila (<code>translateRows</code>), antes de los dos caminos, el validado y el que entrega el <code>FormData</code> sin validar. 0 átomos nuevos. <b>Mutaciones:</b> sin la llamada fallan los dos casos; con el id de la fila en vez de su posición falla el de la lista. Documentado en <code>docs/events/change.md</code> y en el CHANGELOG.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p>Fase 3. Decidir qué es lo correcto y dejarlo escrito: o el envío omite los controles <code>transient</code>, o la documentación dice que llegan vacíos. <b>Crear primero:</b> la prueba de arriba. <b>Antes:</b> <code>"preset": ""</code> en cada envío. <b>Después:</b> el envío y la documentación dicen lo mismo.</p>',
        },
      ],
    },
    {
      code: 'INV-VC1',
      title:
        'Un host controlado que vacía la clave de una fila que asignó una regla no vacía el campo: sigue mostrando lo que asignó la regla',
      sev: 'mejora',
      cat: 'errores',
      st: 'descartado',
      stLabel: 'Descartado: lo causa el host plano de la página de pruebas',
      audit: 'audit-2026-12-18-stack',
      sections: [
        {
          label: 'Qué pasa',
          html: "<p>En <code>/reactive</code>, una regla asigna <code>[{ kind: 'first' }, { kind: 'second' }]</code>; después el host escribe <code>{ items: [{ kind: 'first', detail: 'One' }, { kind: '', detail: 'Two' }] }</code>, y <code>items.1.kind</code> sigue en <code>second</code>. Igual en <code>main</code> y con la corrección de BUG-VC1.</p>",
        },
        {
          label: 'Causa',
          html: "<p>No es de la librería. El host por defecto de <code>/reactive</code> guarda cada reporte con su propia clave (<code>items.1.kind: 'second'</code>), y <code>__lunaWrite</code> mezcla <code>items</code> encima sin quitarla. La búsqueda prefiere una clave plana igual a la ruta (<code>resolveEntry</code>, documentado en <code>docs/setup.md</code>), así que el host sigue diciendo <code>second</code>. Un registro temporal en <code>onEntryChange</code> lo mostró: tras la escritura, ningún campo de la fila 1 recibe una entrada nueva, y tampoco cambia <code>detail</code>. Con el host escribiendo las claves planas, o con el host anidado (<code>host.nested</code>), el campo cambia.</p>",
        },
        {
          label: 'Lo que sí encontró',
          html: '<p>Al investigarlo con el host anidado apareció un fallo de la primera versión de la corrección de BUG-VC1: un host que vaciaba o dejaba fuera la clave no traía el valor por defecto, cuando <code>main</code> sí lo trae. Corregido en la misma rama y cubierto por <code>take their default when the host empties one</code> y <code>take their default when the host leaves one out</code>. Ver BUG-VC1.</p>',
        },
      ],
    },
    {
      code: 'FLK-02',
      title:
        'Seis búsquedas por texto encuentran también el JSON del editor de código y fallan cuando el editor se dibuja primero',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en claude/flk-editor-text',
      audit: 'test-audit-2026-12-18-editor',
      sections: [
        { label: 'Área', html: '<p>Inestables.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>cols.spec.ts</code> (líneas 77, 150 y 204), <code>failed-submit-focus.spec.ts</code> (82 y 247) y <code>list-duplicate-keys.spec.ts</code> (43): <code>getByText</code> sin <code>exact</code> con un texto que el formulario muestra y que también está escrito en su definición.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La página de pruebas muestra la definición del formulario en el editor Monaco, que se descarga de <code>cdn.jsdelivr.net</code> (<code>@monaco-editor/loader</code>). Si el editor se dibuja antes de la aserción, <code>getByText</code> encuentra el texto dos veces: en el formulario y entre comillas en el JSON (<code>span.mtk5</code>). <code>toBeVisible</code> falla por modo estricto y <code>toHaveCount(2)</code> recibe 4. Es una carrera: en Firefox el editor suele ganarla y en Chromium casi nunca.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con una prueba temporal sobre la definición de <code>list-duplicate-keys.spec.ts</code>, 10 corridas por navegador: como la hace la suite, Chromium 10 de 10 y Firefox 2 de 10; esperando antes a que el editor muestre el texto, 0 de 10 en los dos; con el CDN del editor bloqueado (<code>page.route</code> con <code>abort</code>), 10 de 10 en los dos. Con la misma espera forzada antes de cada una de las seis aserciones, los localizadores de <code>main</code> fallan 12 de 12 casos en Chromium y Firefox, todos por el texto del editor.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>Las seis búsquedas piden <code>{ exact: true }</code>, como se hizo en <code>list-preview-object.spec.ts</code>: el editor muestra el texto entre comillas o dentro de una línea más larga, y una coincidencia exacta lo deja fuera. La búsqueda de <code>failed-submit-focus.spec.ts:48</code> queda igual, porque su texto lo genera la librería y no está en la definición. Con la espera forzada, los seis casos pasan en Chromium y Firefox (32 de 32 con el resto de los dos archivos); sin forzar, las tres pruebas pasan 480 de 480 con <code>--repeat-each=10 --retries=0</code> en Chromium, Firefox y WebKit.</p>',
        },
      ],
    },
    {
      code: 'BUG-04',
      title:
        'Un valor «..» en un segmento de la URL de un origen remoto sale de ese segmento: /api/countries/{value}/cities pide /api/cities',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #214',
      sevNote: 'también de seguridad',
      audit: 'audit-2026-11-22',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/string.ts</code>: <code>interpolateUrl</code> codifica cada valor con <code>encodeURIComponent</code>, que deja <code>.</code> y <code>..</code> tal cual.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p><code>docs/fields/data-source.md</code>, en «A value in the URL is encoded», promete que un valor no puede «salir de su segmento». Con la plantilla <code>/api/countries/{value}/cities</code>, el valor <code>..</code> da <code>/api/countries/../cities</code>, y al resolverla la URL pide <code>/api/cities</code>. El valor <code>.</code> da <code>/api/countries/cities</code>. <code>../../admin</code> sí queda en su segmento (<code>..%2F..%2Fadmin</code>), porque las barras se codifican. En la consulta no pasa nada: <code>?country=..</code> llega como el valor <code>..</code>.</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>Bajo. El valor tiene que ser exactamente <code>.</code> o <code>..</code> y solo sube un nivel por segmento, sin cambiar el host. Lo puede poner quien controla las opciones, por ejemplo una respuesta remota comprometida, y así llevar el pedido a un endpoint hermano del mismo host.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/unit/source-event.spec.ts :: handleSourceEvent values in a url &gt; should keep a dot segment value inside its path segment</code>, marcada como <code>test.fails</code>. Sin la marca falla por la razón que dice el comentario: la ruta queda en <code>["", "api", "cities"]</code> en vez de 5 segmentos.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-22',
          html:
            '<p>La regla vive en <code>interpolateUrl</code> (<code>luna-core/src/util/string.ts</code>), donde se arma la URL: al escribirla, recorre los segmentos de la ruta y, si uno que escribe un valor (entero o junto a texto de la plantilla) queda en <code>.</code> o <code>..</code>, devuelve la plantilla con todos sus marcadores sin resolver. Así el pedido se cancela por el mismo camino que un marcador que no se resuelve: <code>use-fetch</code> no pide nada y no se registra nada. La comprobación lee el segmento como lo lee el estándar URL: <code>%2E</code> en mayúscula o minúscula cuenta como punto, un tab o salto de línea no lo oculta, y los espacios de los extremos de la plantilla no cuentan. La consulta y el fragmento no se revisan. <code>replacePlaceholders</code> y <code>interpolateUrl</code> resuelven cada marcador con la misma función, <code>resolvePlaceholder</code>.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Plantilla y valor</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td><code>/api/countries/{value}/cities</code>, <code>..</code></td><td>pide <code>/api/cities</code></td><td>no pide nada</td></tr>' +
            '<tr><td><code>/api/countries/{value}/cities</code>, <code>.</code></td><td>pide <code>/api/countries/cities</code></td><td>no pide nada</td></tr>' +
            '<tr><td><code>/api/{value}./cities</code>, <code>.</code></td><td>pide <code>/cities</code></td><td>no pide nada</td></tr>' +
            '<tr><td><code>/api/cities?country={value}</code>, <code>..</code></td><td><code>country=..</code></td><td>igual</td></tr>' +
            '<tr><td><code>/api/countries/{value}/cities</code>, <code>a..b</code> o <code>../../admin</code></td><td>queda en su segmento</td><td>igual</td></tr>' +
            '</tbody></table></div>' +
            '<p>Una plantilla que es solo <code>{url}</code> no cambia: el valor es la URL y lo revisa <code>remotePatterns</code>. Documentado en <code>docs/fields/data-source.md</code>, «A value in the URL is encoded», con enlace a <code>docs/interpolation/overview.md#an-unresolved-placeholder-cancels-a-request</code>.</p>' +
            '<p>Pruebas: la de arriba se reescribió sin <code>.fails</code> y se sumaron casos, en <code>tests/unit/source-event.spec.ts :: handleSourceEvent values in a url</code>: <code>..</code> y <code>.</code> en la ruta, un valor que completa un segmento de puntos (<code>{value}.</code>, <code>%2e{value}</code>, al inicio y al final de la plantilla), un tab y espacios en los extremos, <code>..</code> en la consulta, y <code>a..b</code>, <code>...</code> y <code>.hidden</code> en la ruta. Las tres que esperan el pedido cancelado fallan con el código anterior. Comprobado en el navegador: con <code>..</code> y <code>.</code> no sale ningún pedido a la ruta y la consola no muestra avisos; con <code>pe</code> se pide <code>/api/countries/pe/cities</code>. 1337 unitarias, lint, typecheck, <code>knip</code> y <code>prettier:check</code> en verde; 290 e2e con orígenes remotos y eventos <code>source</code> en Chromium, sobre <code>pnpm serve</code>.</p>' +
            '<p>CodeQL marcó en el PR la primera versión: la regex que recortaba los bordes de la plantilla volvía a intentar desde cada posición, cuadrática con una tira larga de caracteres de control. Se reemplazó por un recorrido de los extremos por índice (<code>1abfd78</code>). Con ese cambio pasan los 18 checks del PR, CodeQL incluido.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> BUG-04. <b>Crear primero:</b> la prueba de arriba. <b>Antes:</b> <code>..</code> pide <code>/api/cities</code> y <code>.</code> pide <code>/api/countries/cities</code>. <b>Después:</b> un valor que ocupa entero un segmento de la ruta y es <code>.</code> o <code>..</code> cancela el pedido, como ya lo cancela un marcador que no se resuelve (<code>docs/interpolation/overview.md#an-unresolved-placeholder-cancels-a-request</code>). Codificarlo no sirve: el estándar URL lee <code>%2E</code> y <code>%2E%2E</code> también como segmentos de puntos (comprobado con <code>new URL</code>: <code>/api/countries/%2E%2E/cities</code> da <code>/api/cities</code>). Los demás valores no cambian, y en la consulta <code>..</code> sigue siendo un valor. Documentar el caso en <code>docs/fields/data-source.md</code>. <b>Mejora esperada:</b> lo que promete la documentación vale para cualquier valor.</p>',
        },
      ],
    },
    {
      code: 'HUE-01',
      title:
        'La guarda de miembros heredados en rutas con puntos se puede romper sin que falle ninguna prueba',
      sev: 'crit',
      sevNote: 'guarda de seguridad',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #208',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/extract.ts:79</code> (<code>resolveEntry</code>, cada paso de una ruta con puntos) y <code>:258</code> (<code>unflatten</code>, cada objeto intermedio). Sin prueba en <code>tests/unit/extract.spec.ts</code> ni en <code>tests/unit/resolve-value.spec.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Las pruebas de SEG-2 cubren un nombre que es en sí un miembro heredado (<code>__proto__</code>, <code>toString</code>) y el filtro <code>isUnsafePath</code>. Ninguna cubre un miembro heredado <b>en medio</b> de una ruta, que es lo que guardan los <code>hasOwn</code> de cada paso. Si alguien los cambia por <code>in</code>, <code>unflatten({ "toString.label": "a" })</code> devuelve <code>{}</code> y escribe <code>label</code> sobre <code>Object.prototype.toString</code>, una función que comparte toda la página, y <code>resolveEntry("address.toString", …)</code> encuentra un valor que nadie escribió.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Con las dos mutaciones aplicadas, un script con <code>tsx</code> sobre el código fuente: original <code>{"toString":{"label":"a"},"valueOf":{"x":1}}</code> y <code>Object.prototype.toString.label</code> <code>undefined</code>; mutado <code>{}</code> y <code>"a"</code>. <code>resolveEntry</code> pasa de <code>{"found":false}</code> a <code>{"found":true}</code>. El bundle de <code>dist</code> cambia con la mutación (hash distinto), así que las e2e corrieron la versión rota.</p>',
        },
        {
          label: 'Mutaciones',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Unitarias (1257)</th><th>E2E Chromium (743)</th></tr></thead><tbody>' +
            '<tr><td>M1 <code>:57</code> <code>hasOwn(currentValue, name)</code> → <code>name in currentValue</code></td><td>falla (3 casos)</td><td>no se corrió</td></tr>' +
            '<tr><td>M2 <code>:79</code> <code>!hasOwn(result, key)</code> → <code>!(key in result)</code></td><td>pasa</td><td rowspan="2">pasan las 743 con M2 y M3 juntas</td></tr>' +
            '<tr><td>M3 <code>:258</code> <code>!hasOwn(current, part)</code> → <code>!(part in current)</code></td><td>pasa</td></tr>' +
            '</tbody></table></div>',
        },
        {
          label: 'Costo',
          html: '<p>Ninguno en tiempo: las pruebas que faltan son unitarias de milisegundos.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Dos casos en <code>tests/unit/extract.spec.ts</code>: <code>unflatten</code> de <code>toString.label</code> y <code>valueOf.x</code> devuelve los objetos anidados y no toca <code>Object.prototype.toString</code>; <code>resolveEntry</code> de <code>address.toString</code> y <code>items.0.constructor</code> responde <code>found: false</code>.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html:
            '<p>Dos casos nuevos en <code>tests/unit/extract.spec.ts</code>, sin tocar el código de la librería. <code>unflatten({ "toString.label": "a", "valueOf.x": 1 })</code> devuelve <code>{ toString: { label: "a" }, valueOf: { x: 1 } }</code> y deja <code>label</code> y <code>x</code> en <code>undefined</code> sobre <code>Object.prototype.toString</code> y <code>Object.prototype.valueOf</code>; un bloque <code>finally</code> los borra, para que una mutación que falla no contamine las pruebas siguientes. <code>resolveEntry</code> de <code>address.toString</code> y de <code>items.0.constructor</code> responde <code>{ found: false, value: undefined }</code>.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>M2 <code>resolveEntry</code>, <code>!hasOwn(result, key)</code> → <code>!(key in result)</code></td><td>pasa (0 de 1257)</td><td>falla 1: <i>should not walk into an inherited member in the middle of a path</i></td></tr>' +
            '<tr><td>M3 <code>unflatten</code>, <code>!hasOwn(current, part)</code> → <code>!(part in current)</code></td><td>pasa (0 de 1257)</td><td>falla 1: <i>should nest under a segment named like an inherited member</i>, que recibe <code>{}</code></td></tr>' +
            '</tbody></table></div>' +
            '<p class="muted">Cada mutación aplicada sola sobre el código fuente, corrida con <code>vitest</code> sobre la spec y revertida. Sin mutaciones pasan las 1332 unitarias, lint, typecheck de los paquetes, <code>knip</code> y <code>prettier --check</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> HUE-01. <b>Crear primero:</b> los dos casos, y ver que fallan con M2 y con M3. <b>Antes:</b> 0 de 1257 unitarias y 0 de 743 e2e atrapan M2 o M3. <b>Después:</b> cada mutación falla al menos un caso. <b>Protección esperada:</b> la guarda que impide escribir sobre miembros compartidos queda fijada.</p>',
        },
      ],
    },
    {
      code: 'FLK-01',
      title:
        'Un clic en Submit justo después de cargar puede enviar el formulario vacío, antes de que el editor lea la definición',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #209',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Inestables.</p>' },
        {
          label: 'Dónde',
          html: '<p>8 casos que hacen clic en Submit en cuanto termina <code>goto</code>: <code>option-not-offered.spec.ts</code> (líneas 107, 114, 135, 148 y 223), <code>date-picker.spec.ts</code> (472 y 513) y <code>form-action.spec.ts</code> (189). La causa está en el banco: <code>apps/react-luna-editor/lib/store.ts</code> lee la definición con <code>atomWithStorage</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El servidor no conoce el <code>localStorage</code>, así que manda un formulario sin campos con su botón Submit. Al hidratar, <code>atomWithStorage</code> empieza con el mismo valor vacío y recién después de montar lee la definición inyectada. Un clic en ese intervalo envía <code>{}</code> con éxito, y la prueba espera hasta el timeout un mensaje de validación que no va a llegar. Los casos que primero esperan un campo de la definición (como <code>open()</code> en <code>readonly-submit.spec.ts</code>) no tienen el problema.</p>',
        },
        {
          label: 'Evidencia',
          html:
            '<ul><li><b>CI:</b> en 3 corridas del 19/11, 4 casos de WebKit pasaron al reintentar, y los 4 son de esta lista: <code>holds back a radio value it does not offer (required: true)</code> en 2 de 3 corridas, <code>holds back a value a list row does not offer</code>, <code>should validate and submit a field named after an object member</code> y <code>should hand a range to its change events as the pair it holds</code>, que recibió <code>Object {}</code>.</li>' +
            '<li><b>Local:</b> <code>option-not-offered</code> y <code>form-action</code> en WebKit con <code>--repeat-each=8 --retries=0</code>: 1 de 184 falla igual.</li>' +
            '<li><b>Causa:</b> una prueba temporal que navega con <code>waitUntil: "commit"</code> y hace clic en Submit falló 1 de 6 veces, y su snapshot muestra «Form submitted successfully» con <code>{}</code> y debajo el campo inyectado.</li></ul>',
        },
        {
          label: 'Costo',
          html: '<p>Cada intento fallido de un caso que espera el mensaje de validación agota el timeout de 15 s: 16, 48 y 2 s por corrida en las 3 medidas, y la mediana de <code>holds back a radio value it does not offer (required: true)</code> en WebKit es 15,8 s, frente a 1 s cuando pasa a la primera. En el peor caso cuesta un job en rojo.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Una espera compartida en <code>tests/e2e/support/</code>, del tipo <code>open(page, definition, route)</code>, que inyecta, navega y espera un elemento que solo tiene la definición inyectada, como ya hace <code>readonly-submit.spec.ts</code>. Otra opción es que el editor marque cuándo terminó de leer la definición (por ejemplo, un <code>data-ready</code> en el formulario) y que la espera lea esa marca. Con eso, los 8 casos dejan de depender del orden de llegada.</p>',
        },
        {
          label: 'Evidencia en CI',
          audit: 'test-audit-2026-11-19',
          html: '<p>En la línea base (<code>next dev</code>, 8 corridas del 19/11) apareció en 6 corridas, siempre en WebKit: <code>option-not-offered</code>, <code>date-picker :: should hold back a host range that runs over a reserved day</code> y <code>form-action</code>. Con WebKit sobre <code>next start</code> (OPT-03), 0 en 12 corridas: producción hidrata más rápido y la ventana casi no se abre. Eso no corrige la carrera, que está en el banco de pruebas y en Chromium sigue sobre <code>next dev</code>.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html:
            '<p>En el banco, no en las pruebas. <code>lib/store.ts</code> lee la definición con <code>getOnInit</code>, al crear el átomo y no en un efecto, y <code>useDefinition()</code> dice si ya pasó la hidratación. Las dos vistas, <code>/</code> y <code>/reactive</code>, montan el formulario y su Submit solo entonces, así que no existe un Submit sin la definición que envía y el clic de Playwright espera solo. Ninguna prueba tuvo que cambiar, y una prueba nueva no puede volver a abrir la carrera. Se descartó la espera compartida en <code>tests/e2e/support/</code>: protege solo a los casos que la usan, y la prueba de la carrera, que hace clic desde la página, sigue fallando con ella.</p>' +
            '<p>La prueba de la carrera es <code>tests/e2e/definition-ready.spec.ts</code>: un hook de devtools hace clic en Submit en un microtask después del primer commit que lo muestra hidratado, antes de que corran los efectos de ese commit.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Medición</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>Prueba de la carrera, <code>next dev</code>, <code>--repeat-each=10</code></td><td>falla 47 de 60: Chromium 19 de 20, Firefox 19 de 20, WebKit 9 de 20; recibe «Form submitted successfully» con <code>{}</code></td><td>pasa 60 de 60</td></tr>' +
            '<tr><td>Prueba de la carrera, <code>next start</code></td><td>pasa 30 de 30: en producción los efectos corren antes del microtask</td><td>pasa</td></tr>' +
            '<tr><td><code>option-not-offered</code>, <code>date-picker</code>, <code>form-action</code> y la prueba de la carrera, <code>--repeat-each=20 --retries=0</code></td><td>1 de 184 en WebKit con 8 repeticiones</td><td>Chromium sobre <code>next dev</code>: 900 de 900; los tres navegadores sobre <code>next start</code>: 2700 de 2700</td></tr>' +
            '</tbody></table></div>' +
            '<p class="muted">Local, 4 workers, servidor reiniciado después de cada build. Pasan la suite e2e completa (Chromium sobre <code>next dev</code> 775 de 775, Firefox y WebKit sobre <code>next start</code> 1548 de 1548), los 13 presupuestos de renders con las sondas, las 1332 unitarias, lint, typecheck, <code>knip</code> y <code>prettier --check</code>. Sin errores ni avisos de hidratación en consola en <code>/</code> y <code>/reactive</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2.</b> FLK-01. <b>Crear primero:</b> la prueba de la carrera, que retrasa la lectura de la definición y hace clic en Submit, y debe fallar sin la espera. <b>Antes:</b> 1 de 184 en local y 4 reintentos en 3 corridas de CI. <b>Después:</b> 0 fallos con <code>--repeat-each=20 --retries=0</code> en los tres navegadores. <b>Ahorro esperado:</b> hasta 48 s por corrida de CI, y ningún job rojo por esta causa.</p>',
        },
        {
          label: 'Prueba',
          audit: 'analisis-antes-del-codigo-2026-12-26',
          html: '<p>El ayudante que hace clic en ese instante vive ahora en <code>tests/e2e/support/first-commit.ts</code> y lo comparte <code>early-changes.spec.ts</code>. Con la definición leída otra vez en un efecto, <code>definition-ready.spec.ts</code> falla 2 de 2 en los tres navegadores, como antes.</p>',
        },
      ],
    },
    {
      code: 'GUA-01',
      title:
        'CI termina en verde con casos que pasaron al reintentar, y nadie se entera',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #211',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Guardas.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>playwright.config.ts</code> (<code>retries: process.env.CI ? 2 : 0</code>) y el job <code>e2e-report</code> de <code>.github/workflows/build-and-test.yml</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con 2 reintentos, un caso que falla y después pasa deja el job en verde. El reporte HTML combinado lo marca como <code>flaky</code>, pero nadie lo abre si CI está verde, y se borra al día siguiente (<code>retention-days: 1</code>).</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Las 3 corridas de PR del 19/11 terminaron en verde con 1, 3 y 1 casos <code>flaky</code>, todos de FLK-01, que existía sin que nadie lo hubiera reportado.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Poco en tiempo (1 a 7 s de reintentos exitosos por corrida, más el intento fallido que cuenta FLK-01); el costo es que la inestabilidad crece sin que se vea.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que <code>e2e-report</code> cuente los casos <code>flaky</code> del reporte combinado y los publique en el resumen del job (<code>$GITHUB_STEP_SUMMARY</code>), o activar <code>failOnFlakyTests</code> de Playwright cuando FLK-01 esté corregido.</p>',
        },
        {
          label: 'Evidencia en CI',
          audit: 'test-audit-2026-11-19',
          html: '<p>Medido el 19/11 sobre los reportes combinados (<code>merge-reports --reporter json</code>). Línea base, 8 corridas en verde: 20 casos <code>flaky</code> en 6 de ellas, todos de WebKit y todos de la familia de FLK-01; los intentos fallidos sumaron de 0 a 125 s por corrida. Con Firefox y WebKit sobre <code>next start</code> (OPT-03), 12 corridas: 0 casos <code>flaky</code>. La guarda sigue haciendo falta: ninguno de los 20 dejó rastro en el PR que corrió.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 6, hecha en #211.</b> GUA-01, después de FLK-01 (corregido en #209). <b>Crear primero:</b> una corrida con un caso inestable a propósito, que tiene que aparecer en el resumen; la del repro lo mostró en los tres navegadores. <b>Antes:</b> 5 casos <code>flaky</code> en 3 corridas sin aviso. <b>Después:</b> cada uno aparece en el resumen de <code>e2e-report</code> y como anotación en su línea, que el PR muestra; la corrida no falla. <b>Protección esperada:</b> una inestabilidad nueva se ve en el PR que la trae.</p>',
        },
        {
          label: 'Corrección',
          html:
            '<p>Aviso, no fallo. Cada shard e2e corre también con el reporter JSON y lo deja junto al blob, en el mismo artefacto, con el navegador y el shard en el nombre (<code>results-webkit-2of3.json</code>): el reporte combinado ya no sabe de qué shard vino cada caso. El paso <i>Report flaky cases</i> de <code>e2e-report</code> los lee con <code>jq</code> y escribe en el resumen de la corrida los totales y una tabla con proyecto, shard, <code>archivo:línea</code>, título e intentos de cada caso <code>flaky</code>, y una anotación <code>::warning</code> en la línea del caso, que el PR muestra. Corre aunque fallen shards (<code>!cancelled()</code>), lee solo los shards que reportaron, dice <i>No case passed only on retry.</i> cuando no hay ninguno, y el reporte HTML combinado sigue igual.</p>' +
            '<p>Se descartó <code>failOnFlakyTests</code>: dejaría los reintentos sin efecto en el veredicto, y un tropiezo de un runner bloquearía un PR que no tiene nada que ver. Con FLK-01 corregido, un caso <code>flaky</code> es la excepción, y verlo basta: la corrida de <code>main</code> después de #209 tuvo 2334 casos y 0 <code>flaky</code>.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Medición</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>Caso que falla en el primer intento y pasa al reintentar (<code>testInfo.retry</code>), temporal</td><td>CI en verde, sin rastro en el PR; solo en el HTML, que se borra en un día</td><td>CI en verde, el caso en el resumen de <code>e2e-report</code> con proyecto y shard, y una anotación en la línea por navegador; 3 casos en Chromium 1/2, Firefox 1/3 y WebKit 1/3 (<a href="https://github.com/jonattanva/luna-form/actions/runs/44986064669">corrida 44986064669</a>)</td></tr>' +
            '<tr><td>Corrida sin casos <code>flaky</code></td><td>nada</td><td>los totales y <i>No case passed only on retry.</i></td></tr>' +
            '</tbody></table></div>' +
            '<p>El paso tarda menos de 1 s y <code>e2e-report</code> 34 s en la corrida del repro. El caso temporal se quitó antes de mergear.</p>',
        },
      ],
    },
    {
      code: 'OPT-02',
      title:
        'Las e2e de CI corren con 1 worker; con 2 la misma suite tarda la mitad',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'medido',
      stLabel: 'Sin aplicar: Playwright recomienda 1 worker en CI',
      sevNote: 'falta medir en CI',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Tiempo de la suite.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>playwright.config.ts</code>: <code>workers: process.env.CI ? 1 : undefined</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Cada job e2e corre sus casos uno detrás de otro, aunque la config ya pide <code>fullyParallel</code>. La corrida de pruebas es casi todo el job, y el job más largo (WebKit 2/2, 713 s de mediana) decide cuándo hay veredicto.</p>',
        },
        {
          label: 'Evidencia',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Chromium, <code>next dev</code>, 743 casos</th><th>Tiempo</th><th>Fallos</th></tr></thead><tbody>' +
            '<tr><td>1 worker</td><td>645 y 522 s</td><td>0 y 0</td></tr>' +
            '<tr><td>2 workers</td><td>268 s</td><td>0</td></tr>' +
            '<tr><td>4 workers</td><td>156 s</td><td>0</td></tr>' +
            '</tbody></table></div><p class="muted">Local, 11 núcleos, <code>CI=1</code>, <code>--retries=0</code>, una corrida por configuración; la carga subió hasta 20 durante la primera de 1 worker por otras sesiones, y la segunda, con carga 3,8 a 6,3, tardó 522 s. Frente a esa, 2 workers son un 49 % menos. El runner de GitHub tiene 4 vCPU, así que el ahorro en CI hay que medirlo allá. Con 2 y 4 workers no apareció ningún fallo nuevo, ni de orden ni de tiempo.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Hoy, 838 s de mediana hasta el veredicto. Si 2 workers rinden en CI la mitad de lo que rinden aquí (un 25 % menos en vez de un 49 %), el job más largo bajaría unos 3 minutos (cálculo, no medición).</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Probar <code>workers: 2</code> en CI en un PR, al menos 3 corridas, comparando cada job con estas medianas y mirando los <code>flaky</code>. Conviene corregir FLK-01 antes, porque más paralelismo agranda la ventana de esa carrera.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html: '<p>No se aplica por ahora. La guía de CI de Playwright recomienda <code>workers: 1</code> en CI, para priorizar estabilidad y reproducibilidad, y paralelizar con shards. Con OPT-03 y OPT-01 el veredicto ya bajó de 822 a 584 s sin cambiar los workers. FLK-01, que más paralelismo habría agrandado, ya está corregido en #209, así que esa razón para esperar ya no aplica. Queda para medir si hace falta bajar más, empezando por Chromium, que hoy es el job más lento.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 3.</b> OPT-02, después de FLK-01 (corregido en #209). <b>Crear primero:</b> 3 corridas de CI con <code>workers: 2</code>. <b>Antes:</b> 838 s hasta el veredicto, WebKit 2/2 en 713 s. <b>Después:</b> los mismos jobs con 2 workers, y 0 casos <code>flaky</code> en el resumen de <code>e2e-report</code>, que desde #211 (GUA-01) los lista. <b>Ahorro esperado:</b> a medir; localmente, 49 % menos en Chromium.</p>',
        },
      ],
    },
    {
      code: 'OPT-03',
      title:
        'Las e2e de CI corren sobre next dev; sobre next start la misma suite pasa entera y tarda entre un 21 y un 30 % menos',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #200',
      sevNote: 'falta medir en CI',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Tiempo de la suite.</p>' },
        {
          label: 'Dónde',
          html: '<p>El paso <code>Start application server</code> del job <code>e2e-test</code>, que corre <code>pnpm serve</code> (<code>next dev</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p><code>next dev</code> compila cada ruta al primer pedido y corre React en modo desarrollo, con StrictMode duplicando renders y efectos. Ninguna prueba de <code>@e2e</code> depende de eso: las 743 de Chromium pasan sobre <code>next start</code>. El job <code>render-budget</code> ya usa producción.</p>',
        },
        {
          label: 'Evidencia',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Chromium, 743 casos</th><th><code>next dev</code></th><th><code>next start</code></th></tr></thead><tbody>' +
            '<tr><td>1 worker, primera corrida</td><td>645 s (carga hasta 20)</td><td>420 s</td></tr><tr><td>1 worker, repetida con menos carga</td><td>522 s</td><td>412 s</td></tr>' +
            '<tr><td>4 workers</td><td>156 s</td><td>109 s</td></tr>' +
            '</tbody></table></div><p class="muted">Local, <code>CI=1</code>, <code>--retries=0</code>, 0 fallos en las seis. La primera corrida de 1 worker sobre <code>next dev</code> coincidió con carga alta de otras sesiones; repetida con carga 3,8 a 6,3, la diferencia queda en 21 %. Con 4 workers, 30 %.</p>',
        },
        {
          label: 'Costo',
          html: '<p>El build de producción del editor ya está en la caché de turbo del job (el paso <code>Build project</code> tarda menos de 5 s), así que servir producción no agrega un build.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Arrancar <code>pnpm start</code> en el job <code>e2e-test</code>. Lo que solo pasa en desarrollo (avisos de <code>logger</code>, StrictMode) ya no se probaría en e2e: cubrirlo con una prueba unitaria o con un proyecto aparte, si hace falta.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html:
            '<p>Medido en GitHub (runner de 4 vCPU, contenedor de Playwright, 1 worker, 2 reintentos), del 19/11. Chromium se queda en <code>next dev</code> para que StrictMode siga corriendo en e2e; no estaba en el camino crítico. Firefox y WebKit pasan a <code>next start</code>, como recomienda la guía de Playwright de Next.js. El <code>.next</code> de producción ya viene de la caché de turbo, así que no se agrega un build.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Configuración en CI</th><th>Corridas</th><th>Veredicto, mediana</th><th>Job e2e más lento, mediana</th><th>Casos <code>flaky</code></th></tr></thead><tbody>' +
            '<tr><td>Línea base: <code>next dev</code>, 2 shards por navegador</td><td>8</td><td>822 s (710 a 1123)</td><td>WebKit 2/2, 719 s</td><td>20 en 6 corridas, todos WebKit</td></tr>' +
            '<tr><td>B: Firefox y WebKit sobre <code>next start</code>, 2 shards (<a href="https://github.com/jonattanva/luna-form/pull/196">#196</a>)</td><td>6</td><td>656 s (592 a 799)</td><td>WebKit 2/2, 556 s</td><td>0; 1 corrida en rojo por un localizador (ver abajo)</td></tr>' +
            '<tr><td>E: B más 3 shards en Firefox y WebKit (<a href="https://github.com/jonattanva/luna-form/pull/197">#197</a>)</td><td>6</td><td>584 s (573 a 602)</td><td>Chromium 2/2 sobre <code>next dev</code>, 503 s</td><td>0, sin fallos</td></tr>' +
            '</tbody></table></div>' +
            '<p>Suma de las duraciones de los casos, mediana: Firefox de 1039 a 803 s (-23 %) y WebKit de 1252 a 979 s (-22 %), en las 12 corridas de B y E. Chromium, que no cambió de servidor, de 770 a 748 s.</p>' +
            "<p><b>Fallo que apareció:</b> en la tercera corrida de B, <code>list-preview-object.spec.ts :: expanded item: keeps preview label but hides badge and tags</code> falló los 3 intentos en WebKit. <code>getByText('Admin')</code> encontraba el token <code>\"Admin\"</code> del editor Monaco, no el badge del formulario. Es un localizador flojo que <code>next start</code> deja ver más seguido. Se corrige con <code>{ exact: true }</code> en el commit <code>test(e2e): match the list preview badge and tags exactly, not the editor's JSON</code>: 120 de 120 en los tres navegadores con <code>--repeat-each=10 --retries=0</code> sobre producción, y con la mutación que deja el badge visible al expandir (<code>field-list-item.tsx:170</code>, sin <code>!isOpen</code>) la prueba falla. Las 6 corridas siguientes, 3 por variante, ya llevan la corrección.</p>" +
            '<p><b>Protección (regla 6):</b> la única rama de la librería que depende del modo es <code>isProduction()</code> de <code>luna-core/src/util/logger.ts</code>, y ninguna e2e lee esos avisos. Lo que solo pasa en desarrollo, StrictMode con renders y efectos dobles, sigue cubierto por Chromium en <code>next dev</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 3.</b> OPT-03. <b>Crear primero:</b> la corrida completa de los tres navegadores sobre <code>next start</code> sin fallos. <b>Antes:</b> 838 s hasta el veredicto. <b>Después:</b> 3 corridas de CI con <code>next start</code>. <b>Ahorro esperado:</b> a medir; localmente, 21 % menos con 1 worker y 30 % con 4.</p>',
        },
      ],
    },
    {
      code: 'DUP-01',
      title:
        'date-submission-dd-mm-yyyy y mm-dd-yyyy atrapan lo mismo que date-submission-default y no prueban el formato que nombran',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #188',
      audit: 'test-audit-2026-11-19',
      sections: [
        {
          label: 'Área',
          html: '<p>Repetidas, y no prueban lo que prometen.</p>',
        },
        {
          label: 'Dónde',
          html: '<p><code>tests/e2e/date-submission-dd-mm-yyyy.spec.ts :: should submit value in yyyy-MM-dd format</code> y <code>tests/e2e/date-submission-mm-dd-yyyy.spec.ts :: should submit value in yyyy-MM-dd format</code>, frente a <code>tests/e2e/date-submission-default.spec.ts :: should submit value in yyyy-MM-dd format after user input</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Los dos archivos son idénticos salvo por <code>advanced.format</code>. Escriben <code>2024-06-15</code>, texto ISO, que <code>readDay</code> lee por su rama ISO antes de mirar el formato. El formato nunca interviene: una mutación que lo ignora pasa en los dos.</p>',
        },
        {
          label: 'Mutaciones',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación (<code>packages/luna-core/src/util/date.ts</code>)</th><th>dd-mm</th><th>mm-dd</th><th>default, after user input</th><th>Otras que la atrapan</th></tr></thead><tbody>' +
            '<tr><td>E2 <code>:538</code> <code>getDateFormat</code> ignora <code>advanced.format</code></td><td>pasa</td><td>pasa</td><td>pasa</td><td>4 unitarias, 2 de <code>date-initial-value</code> y 2 de <code>date-picker</code></td></tr>' +
            '<tr><td>E3 <code>:435</code> sin la rama ISO de <code>readDay</code></td><td>pasa</td><td>pasa</td><td>pasa</td><td>ninguna de las 6 de <code>date-submission-*</code></td></tr>' +
            '<tr><td>E4 <code>:468</code> <code>toNativeDate</code> escribe <code>yyyy-dd-MM</code></td><td>falla</td><td>falla</td><td>falla</td><td>las otras 2 de <code>date-submission-default</code></td></tr>' +
            '</tbody></table></div><p class="muted">Chromium, <code>next dev</code>, librería reconstruida y servidor reiniciado por mutación.</p>',
        },
        {
          label: 'Costo',
          html: '<p>2 casos por navegador, unos 2 s cada uno en CI: alrededor de 12 s por corrida. El costo mayor es la falsa seguridad, porque los nombres dicen que los formatos <code>dd/MM/yyyy</code> y <code>MM/dd/yyyy</code> están probados al enviar.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Convertirlos en lo que prometen: escribir el día en el formato del campo (<code>15/06/2024</code> y <code>06/15/2024</code>) y esperar <code>2024-06-15</code> en el envío, en un solo archivo con un loop por formato. Así atrapan E2, que hoy solo atrapan <code>date-picker</code> y <code>date-initial-value</code> por el lado de lo que se muestra.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html:
            '<p>Commit <code>test(e2e): submit a day typed in the date field\'s own format</code> en la rama <code>claude/busy-swanson-fe8379</code>, desde <code>main</code> en <code>5b26630</code>, en el <a href="https://github.com/jonattanva/luna-form/pull/188">PR #188</a>. Los dos archivos se reemplazan por <code>tests/e2e/date-submission-format.spec.ts</code>, con un caso por formato que escribe <code>15/06/2024</code> en <code>dd/MM/yyyy</code> y <code>06/15/2024</code> en <code>MM/dd/yyyy</code>, espera a que el campo se vea (FLK-01) y espera <code>"birth_date": "2024-06-15"</code> en el envío.</p>' +
            '<p>El campo de fecha del editor le pasa al formulario el texto tal como se escribe. El formulario lo lee en el formato del campo y guarda el día como <code>yyyy-MM-dd</code>. Al perder el foco, el campo muestra ese día en su formato, y eso es lo que manda el <code>FormData</code> del envío. Por eso <code>2024-06-15</code> escrito en un campo <code>dd/MM/yyyy</code> se envía como <code>15/06/2024</code>, sin pasar por la rama ISO.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes: dd-mm y mm-dd</th><th>Después: <code>date-submission-format</code>, 2 casos</th><th><code>date-submission-default</code>, 4 casos</th></tr></thead><tbody>' +
            '<tr><td>E2 <code>getDateFormat</code> ignora <code>advanced.format</code></td><td>pasan</td><td>fallan los 2</td><td>pasan los 4</td></tr>' +
            '<tr><td>E3 sin la rama ISO de <code>readDay</code></td><td>pasan (medido otra vez)</td><td>fallan los 2</td><td>pasan los 4</td></tr>' +
            '<tr><td>E4 <code>toNativeDate</code> escribe <code>yyyy-dd-MM</code></td><td>fallan</td><td>fallan los 2</td><td>fallan 3, pasa el que retiene un texto que no es fecha</td></tr>' +
            '</tbody></table></div>' +
            '<p>Las 3 mutaciones siguen fallando con la suite resultante. Que el caso nuevo atrape E3 depende de hacer clic en Submit desde el campo: con un <code>blur</code> explícito antes, el día escrito en el formato del campo también se envía bien con E3. No es lo que la prueba promete, así que E3 no cuenta como protección de este archivo.</p>' +
            '<p class="muted">Chromium, <code>next dev</code> en un puerto propio, librería reconstruida y servidor reiniciado por mutación, revertida después (<code>git status</code> limpio). En verde: <code>date-submission-format</code>, <code>date-submission-default</code>, <code>date-picker</code> y <code>date-initial-value</code> en Chromium, Firefox y WebKit (102 casos). Pasan build, lint, tipos y unitarias. <code>knip</code> falla por exportaciones sin usar de <code>luna-core</code> que este cambio no toca.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 4.</b> DUP-01. <b>Crear primero:</b> la tabla de mutaciones de arriba. <b>Antes:</b> 2 archivos que atrapan solo E4, igual que <code>date-submission-default</code>. <b>Después:</b> un archivo con un caso por formato que atrapa E2 y E4. <b>Protección esperada:</b> el envío de un día escrito en cada formato queda probado.</p>',
        },
      ],
    },
    {
      code: 'OPT-01',
      title:
        'El shard 2 de cada navegador tarda entre 80 y 110 s más que el shard 1',
      sev: 'optim',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #200',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Tiempo de la suite.</p>' },
        {
          label: 'Dónde',
          html: '<p>La matriz <code>shard: [1, 2]</code> del job <code>e2e-test</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Playwright reparte los casos entre shards por cantidad, no por duración. Los archivos más caros caen en la segunda mitad: <code>readonly-submit</code> (189 s sumando navegadores), <code>option-not-offered</code> (79 s) y <code>select-double-selection-bug</code> (52 s). El job más largo de la matriz es siempre un shard 2.</p>',
        },
        {
          label: 'Evidencia',
          html: '<div class="table-wrap"><table><thead><tr><th>Navegador</th><th>Shard 1/2</th><th>Shard 2/2</th><th>Diferencia</th></tr></thead><tbody><tr><td>Chromium</td><td>431 s</td><td>509 s</td><td>78 s</td></tr><tr><td>Firefox</td><td>577 s</td><td>677 s</td><td>100 s</td></tr><tr><td>WebKit</td><td>603 s</td><td>713 s</td><td>110 s</td></tr></tbody></table></div><p class="muted">Medianas de 8 corridas exitosas del 18 y 19/11.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Con los dos shards de WebKit iguales, el job más largo bajaría unos 55 s (la mitad de la diferencia; cálculo sobre las medianas, no medición).</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Si OPT-02 y OPT-03 no alcanzan, darle a WebKit un tercer shard o repartir por duración. Medirlo después de OPT-02, porque con más workers la diferencia cambia.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19',
          html:
            '<p>Medido junto con OPT-03 (variante E, <a href="https://github.com/jonattanva/luna-form/pull/197">#197</a>, 6 corridas): Firefox y WebKit en 3 shards sobre <code>next start</code>. Medianas: WebKit 430, 321 y 437 s; Firefox 350, 260 y 378 s. El veredicto baja a 584 s (573 a 602), frente a 656 s con 2 shards (B) y 822 s en la línea base, y el rango se cierra de 413 a 29 s.</p>' +
            '<p>El job más lento pasa a ser Chromium 2/2 sobre <code>next dev</code> (503 s de mediana, el último en 4 de 6 corridas). El shard 2/3 sigue tardando unos 110 s menos que los otros dos, porque Playwright reparte por cantidad de casos y no tiene opción para repartir por duración, así que equilibrarlo más no acorta el veredicto mientras Chromium sea el último. Son 8 jobs e2e en vez de 6, pero suman 3121 s de job frente a 3469 s en la línea base.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 3.</b> OPT-01, después de OPT-02. <b>Crear primero:</b> las duraciones por shard con la nueva configuración. <b>Antes:</b> 110 s de diferencia en WebKit. <b>Después:</b> menos de 30 s. <b>Ahorro esperado:</b> unos 55 s en el camino crítico.</p>',
        },
      ],
    },
    {
      code: 'INV-01',
      title:
        'Falta la matriz de funcionalidad por nivel y el mapa de cobertura de las unitarias',
      sev: 'optim',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Resuelto en test-audit-2026-11-19-matriz',
      audit: 'test-audit-2026-11-19',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Qué pasa',
          html: '<p>Esta corrida buscó huecos con mutaciones dirigidas (9 en unitarias, 4 en e2e) y no con la matriz completa. No hay proveedor de cobertura instalado (<code>@vitest/coverage-v8</code>), y el comando pide preguntar antes de instalarlo. 27 módulos de <code>luna-react/src/client/{lib,hook}</code> y 2 de <code>luna-core</code> no los importa ninguna unitaria (el mayor, <code>agent-host.ts</code>, 805 líneas), aunque las e2e sí los recorren.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>De las 9 mutaciones unitarias, 6 las atrapó la suite, 1 resultó equivalente (vaciar la lista de patrones remotos ya da <code>false</code> por <code>[].some</code>) y 2 sobrevivieron (HUE-01).</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>En la próxima corrida: instalar el proveedor de cobertura si se aprueba, armar la matriz con la lista de flujos críticos del comando, y mutar los módulos que solo cubren las e2e.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19-matriz',
          html: '<p>Se agregó <code>@vitest/coverage-v8</code> 5.1.0 como devDependency (aprobado) y se armaron la matriz de funcionalidad por nivel, el mapa de cobertura de las unitarias y una muestra de 10 afirmaciones de <code>docs/</code>; están en el resumen de <code>test-audit-2026-11-19-matriz</code>. De 9 mutaciones, 8 pasaron las 1282 unitarias; de esas, 7 pasaron también las 762 e2e de Chromium y quedaron como HUE-02, HUE-03 y HUE-04, y la de <code>compose-list-value.ts</code> la atrapan 4 e2e, así que lo anidado está cubierto arriba aunque no abajo. Dos afirmaciones de <code>docs/</code> sin prueba y sin mutación posible quedan en INV-02.</p>',
        },
      ],
    },
    {
      code: 'HUE-02',
      title:
        'Las aserciones min, max, minItems y maxItems de rules y las formas arreglo y any de when no tienen ninguna prueba',
      sev: 'crit',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #202',
      audit: 'test-audit-2026-11-19-matriz',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/schema.ts:1199</code> (<code>runAssert</code>, casos <code>minItems</code>, <code>maxItems</code>, <code>min</code> y <code>max</code>, y <code>sizeOf</code> en <code>:1279</code>) y <code>:1180</code> (<code>whenHolds</code>, la forma arreglo en <code>:1185</code> y <code>any</code> en <code>:1194</code>). Las únicas reglas en las pruebas son <code>required</code>, <code>oneOf</code> y <code>pattern</code> (<code>tests/unit/declarative-validation.spec.ts</code>, <code>tests/e2e/declarative-validation.spec.ts</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p><code>docs/validation/overview.md</code> documenta siete aserciones de <code>rules</code> y tres formas de <code>when</code>. Cuatro de las aserciones y dos de las formas no las ejecuta ninguna prueba: la cobertura marca sin recorrer las líneas <code>:1204</code> a <code>:1210</code> y <code>:1280</code> a <code>:1288</code>. Se puede invertir una comparación, aceptar todo o cambiar AND por OR y la suite sigue verde, así que un formulario que confía en <code>max</code> para limitar un valor podría enviar cualquier cosa.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Cada mutación se corrió sola contra las unitarias (1282 casos, 1281 pasan y 1 fallo esperado, igual que sin mutar). Las seis juntas con M7 de HUE-03, con <code>pnpm build</code> y el bundle verificado (<code>any.every</code> aparece en <code>dist/client/esm</code> y <code>dist/schema</code>), pasan las 762 e2e de Chromium sobre <code>next dev</code> propio, 4 workers, <code>--retries=0</code>. Revertidas y reconstruidas.</p>',
        },
        {
          label: 'Mutaciones',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Unitarias (1282)</th><th>E2E Chromium (762)</th></tr></thead><tbody>' +
            '<tr><td>M1 <code>:1208</code> <code>min</code>: <code>sizeOf(value) &gt;= Number</code> → <code>&lt;=</code></td><td>pasa</td><td rowspan="6">pasan las 762 con M1 a M7 juntas</td></tr>' +
            '<tr><td>M2 <code>:1210</code> <code>max</code>: <code>&lt;=</code> → <code>&gt;=</code></td><td>pasa</td></tr>' +
            '<tr><td>M3 <code>:1204</code> <code>minItems</code>: toda la condición → <code>return true</code></td><td>pasa</td></tr>' +
            '<tr><td>M4 <code>:1206</code> <code>maxItems</code>: <code>&lt;=</code> → <code>&gt;=</code></td><td>pasa</td></tr>' +
            '<tr><td>M5 <code>:1194</code> <code>when.any.some</code> → <code>when.any.every</code></td><td>pasa</td></tr>' +
            '<tr><td>M6 <code>:1185</code> <code>when.every</code> (arreglo) → <code>when.some</code></td><td>pasa</td></tr>' +
            '</tbody></table></div>',
        },
        {
          label: 'Costo',
          html: '<p>Ninguno en tiempo: lo que falta son unitarias de milisegundos sobre <code>buildSchema</code>.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Crear casos en <code>tests/unit/declarative-validation.spec.ts</code>: para cada aserción, un valor en el borde que pasa y uno que no (un número, un texto y un arreglo para <code>min</code> y <code>max</code>); para <code>when</code>, un arreglo con una condición falsa que no debe correr la aserción y un <code>any</code> con una sola condición verdadera que sí. Una e2e no hace falta: el cableado de <code>rules</code> ya lo cubre <code>tests/e2e/declarative-validation.spec.ts</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> HUE-02. <b>Crear primero:</b> los casos, y ver que cada uno de M1 a M6 hace fallar al menos uno. <b>Antes:</b> 0 de 1282 unitarias y 0 de 762 e2e atrapan M1 a M6. <b>Después:</b> cada mutación falla al menos un caso. <b>Protección esperada:</b> las siete aserciones y las tres formas de <code>when</code> que documenta <code>docs/</code> quedan fijadas.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19-matriz',
          html:
            '<p>Commit <code>f73027d</code> en la rama <code>claude/fix-hue-02-rules-assertions</code>, desde <code>main</code> (<code>276089c</code>), en el <a href="https://github.com/jonattanva/luna-form/pull/202">PR #202</a>. Doce casos en <code>tests/unit/declarative-validation.spec.ts</code>, por <code>buildFormSchema</code>: <code>min</code> y <code>max</code> con un valor en el borde que pasa y uno pasado que se frena con el mensaje de la regla, sobre un número, un texto y un arreglo; <code>minItems</code> y <code>maxItems</code> igual sobre un arreglo; un <code>when</code> arreglo con una condición falsa que no corre la aserción y con todas verdaderas que sí; un <code>any</code> con una sola verdadera que la corre y con ninguna que no. El código coincide con <code>docs/</code>: no cambia nada fuera de la prueba. Cada mutación se aplicó sola contra ese archivo y se revirtió. Pasan las unitarias (1300 y 1 fallo esperado), <code>lint</code> y <code>prettier</code>; <code>tsc</code> de la raíz y <code>knip</code> ya fallaban igual en <code>main</code> por archivos que este cambio no toca.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>M1 <code>min</code>: <code>&gt;=</code> → <code>&lt;=</code></td><td>pasa</td><td>fallan 5: <code>min</code> con número, texto y arreglo, y los dos casos de <code>when</code> que corren la aserción</td></tr>' +
            '<tr><td>M2 <code>max</code>: <code>&lt;=</code> → <code>&gt;=</code></td><td>pasa</td><td>fallan 3: <code>max</code> con número, texto y arreglo</td></tr>' +
            '<tr><td>M3 <code>minItems</code>: <code>return true</code></td><td>pasa</td><td>falla 1: <code>minItems</code> bajo el borde</td></tr>' +
            '<tr><td>M4 <code>maxItems</code>: <code>&lt;=</code> → <code>&gt;=</code></td><td>pasa</td><td>falla 1: <code>maxItems</code> sobre el borde</td></tr>' +
            '<tr><td>M5 <code>when.any.some</code> → <code>every</code></td><td>pasa</td><td>falla 1: <code>any</code> con una sola condición verdadera</td></tr>' +
            '<tr><td>M6 <code>when.every</code> (arreglo) → <code>some</code></td><td>pasa</td><td>falla 1: arreglo con una condición falsa</td></tr>' +
            '</tbody></table></div>',
        },
      ],
    },
    {
      code: 'HUE-03',
      title:
        'Ninguna prueba cubre un origen remoto que responde con un error, falla en la red o no devuelve JSON',
      sev: 'crit',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #204',
      audit: 'test-audit-2026-11-19-matriz',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/fetcher.ts:36-41</code> (el <code>throw response</code> de una respuesta no 2xx) y <code>packages/luna-react/src/client/hook/use-fetch.ts</code> (el <code>error</code> de SWR y el <code>getArray</code> que da <code>null</code>). <code>tests/unit/fetcher.spec.ts</code> solo prueba respuestas 200; en <code>tests/e2e/</code> el único <code>status: 404</code> (<code>event.spec.ts:65</code>) es una guarda contra fixtures que faltan, no una prueba.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p><code>docs/fields/data-source.md</code>, sección Failures, promete que una respuesta no 2xx se registra y el campo muestra una lista vacía, y que una respuesta que no es JSON falla igual. Ninguna prueba lo comprueba: si <code>fetcher</code> deja de distinguir el estado, el cuerpo del error se usa como opciones (con un error que es un arreglo, o que tiene un arreglo en el <code>namespace</code>, el campo ofrece y acepta esas entradas) y la suite sigue verde. Tampoco hay prueba de un fallo de red ni de un JSON sin arreglo en el <code>namespace</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>M7 contra las unitarias: 1281 pasan y 1 fallo esperado, igual que sin mutar. Con M1 a M6 de HUE-02, <code>pnpm build</code> y servidor reiniciado: pasan las 762 e2e de Chromium (4 workers, <code>--retries=0</code>, 2,8 min). La cobertura marca sin recorrer <code>fetcher.ts:41</code>. Revertida y reconstruida.</p>',
        },
        {
          label: 'Mutaciones',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Unitarias (1282)</th><th>E2E Chromium (762)</th></tr></thead><tbody>' +
            '<tr><td>M7 <code>fetcher.ts:37</code> <code>if (request.ok)</code> → <code>if (true)</code></td><td>pasa</td><td>pasa</td></tr>' +
            '</tbody></table></div>',
        },
        {
          label: 'Costo',
          html: '<p>Una unitaria de milisegundos y una e2e de unos 2 s por navegador, unos 6 s por corrida de CI.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>En <code>tests/unit/fetcher.spec.ts</code>: una respuesta 500 con cuerpo JSON rechaza con ese cuerpo, y una que no es JSON rechaza. En <code>tests/e2e/</code>: un <code>select</code> con origen remoto cuyo <code>page.route</code> responde 500 con un arreglo como cuerpo, otro que aborta el pedido y otro con JSON sin arreglo en el <code>namespace</code>; en los tres el campo no ofrece opciones y el formulario sigue usable.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> HUE-03. <b>Crear primero:</b> la unitaria del 500 y la e2e con el 500, y ver que ambas fallan con M7. <b>Antes:</b> 0 de 1282 unitarias y 0 de 762 e2e atrapan M7. <b>Después:</b> M7 falla en las dos. <b>Protección esperada:</b> el contrato de la sección Failures de <code>data-source.md</code> queda fijado en los tres casos (error HTTP, red y respuesta inválida).</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19-matriz',
          html:
            '<p>Commit <code>d82aacf</code> en la rama <code>claude/fix-hue-03-remote-failures</code>, desde <code>main</code> (<code>572eef1</code>), en el <a href="https://github.com/jonattanva/luna-form/pull/204">PR #204</a>. Dos casos en <code>tests/unit/fetcher.spec.ts</code>: un 500 con un arreglo JSON como cuerpo rechaza con ese cuerpo, y un 200 con cuerpo HTML rechaza con <code>SyntaxError</code>. Un bloque nuevo en <code>tests/e2e/select.spec.ts</code> (no hizo falta un archivo nuevo), con un <code>select</code> remoto junto a un texto: el <code>page.route</code> responde 500 con un arreglo de opciones, aborta el pedido, o responde un JSON con las opciones fuera del <code>namespace</code>. En los tres, una vez resuelto el pedido, el <code>select</code> abre sin opciones, se cierra, el texto se escribe y el envío manda <code>{ name: "Ada", fruit: "" }</code>. El código y <code>docs/</code> coinciden: no hubo que cambiar nada fuera de las pruebas. Las 3 e2e pasan en Chromium, Firefox y WebKit (unos 2 s cada una); las 1319 unitarias, lint y tipos de los archivos tocados, en verde.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>M7 <code>fetcher.ts:37</code> <code>if (request.ok)</code> → <code>if (true)</code></td><td>pasan las 1282 unitarias y las 762 e2e de Chromium</td><td>falla la unitaria del 500 (resuelve con el cuerpo en vez de rechazar) y, con <code>pnpm build</code> y servidor reiniciado, la e2e del 500 en Chromium (el <code>select</code> ofrece 2 opciones en vez de 0). Revertida, reconstruida y en verde otra vez</td></tr>' +
            '</tbody></table></div>',
        },
      ],
    },
    {
      code: 'HUE-04',
      title: 'El operador contains no lo ejecuta ninguna prueba',
      sev: 'crit',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #201',
      audit: 'test-audit-2026-11-19-matriz',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/operator.ts:90-98</code> (<code>contains</code>). <code>tests/unit/operator-map.spec.ts</code> solo comprueba que la clave existe; hay un <code>operator-*.spec.ts</code> por cada operador de comparación salvo este, y ninguna definición de <code>tests/e2e/</code> lo usa.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p><code>contains</code> es uno de los operadores que <code>docs/validation/overview.md</code> declara compartidos por <code>custom</code>, <code>requiredWhen</code>, los <code>when</code> de <code>rules</code> y las condiciones de los eventos de cambio. Si deja de funcionar, una condición <code>contains</code> nunca se cumple: un campo que debía mostrarse o volverse requerido no lo hace, y la suite sigue verde.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>M9 contra las unitarias: 1281 pasan y 1 fallo esperado, igual que sin mutar. Con <code>pnpm build</code> (bundle verificado: <code>String(n).length&gt;=0?!1</code> en <code>dist/client/esm</code>) y servidor reiniciado, e2e de Chromium: pasan las 762 (4 workers, <code>--retries=0</code>, 3,1 min). Revertida y reconstruida.</p>',
        },
        {
          label: 'Mutaciones',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Unitarias (1282)</th><th>E2E Chromium (762)</th></tr></thead><tbody>' +
            '<tr><td>M9 <code>operator.ts:90</code> al entrar a <code>contains</code>: <code>if (String(value).length &gt;= 0) return false</code> (siempre <code>false</code>)</td><td>pasa</td><td>pasa (las 762, 3,1 min)</td></tr>' +
            '</tbody></table></div>',
        },
        {
          label: 'Costo',
          html: '<p>Ninguno en tiempo: una unitaria de milisegundos.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Crear <code>tests/unit/operator-contains.spec.ts</code>, como los demás operadores: texto que contiene y que no, arreglo que contiene el valor (también con números contra texto, por el <code>map(String)</code>) y que no, y cualquier otro tipo da <code>false</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> HUE-04. <b>Crear primero:</b> el archivo, y ver que falla con M9. <b>Antes:</b> 0 de 1282 unitarias y 0 de 762 e2e atrapan M9. <b>Después:</b> M9 falla. <b>Protección esperada:</b> los doce operadores documentados quedan fijados.</p>',
        },
        {
          label: 'Prueba',
          audit: 'test-audit-2026-11-19-matriz',
          html: "<p>Nuevo <code>tests/unit/operator-contains.spec.ts</code>, con el estilo de los demás <code>operator-*.spec.ts</code>, 8 casos: texto que contiene el valor y que no (el valor se pasa a texto, <code>'order-123'</code> contiene <code>123</code>); arreglo que contiene el valor y que no, también números contra texto por el <code>map(String)</code>, y elementos que se comparan enteros, no por subcadena; número, <code>null</code>, <code>undefined</code>, objeto y booleano dan <code>false</code>. El comportamiento coincide con <code>docs/validation/overview.md</code> (<i>current (string/array) contains value</i>); no hubo diferencia entre código y documentación.</p><p>Para cerrar los doce operadores, dos specs más con 9 casos en total: <code>operator-exists.spec.ts</code> (presente, <code>0</code> y <code>false</code> cuentan como presentes, <code>null</code>, <code>undefined</code> y <code>''</code> como ausentes, un arreglo se lee por su largo, también un rango de dos días como dice <code>docs/fields/input.md</code>, y el valor se ignora) y <code>operator-truthy.spec.ts</code> (valores verdaderos y falsos, un arreglo se lee por su largo, también <code>[false]</code>, y el valor se ignora).</p>",
        },
        {
          label: 'Mutaciones',
          audit: 'test-audit-2026-11-19-matriz',
          html:
            '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td>M9 <code>operator.ts:90</code>: <code>if (String(value).length &gt;= 0) return false</code> (siempre <code>false</code>)</td><td>pasan las 1282 unitarias y las 762 e2e de Chromium</td><td>fallan 4 de los 8 casos nuevos, todos los que esperan <code>true</code></td></tr>' +
            '<tr><td>Control: la misma línea con <code>return true</code> (siempre <code>true</code>)</td><td>no se midió</td><td>fallan 6 de los 8 casos nuevos</td></tr>' +
            '<tr><td>M10 <code>exists</code>, rama arreglo: <code>return true</code> (<code>[]</code> cuenta como presente)</td><td>la atrapa solo <code>operator-empty.spec.ts</code>, de forma indirecta</td><td>falla también el caso de arreglos de <code>operator-exists.spec.ts</code></td></tr>' +
            '<tr><td>M11 <code>truthy</code>, rama arreglo (<code>:116</code>): <code>return Boolean(current)</code> (<code>[]</code> cuenta como verdadero)</td><td>pasan las 1296 unitarias</td><td>falla el caso de arreglos de <code>operator-truthy.spec.ts</code></td></tr>' +
            '<tr><td>M12 <code>exists</code>, final: <code>return Boolean(current)</code> (<code>0</code> y <code>false</code> cuentan como ausentes)</td><td>la atrapa solo <code>operator-empty.spec.ts</code>, de forma indirecta</td><td>falla también el caso de escalares falsos de <code>operator-exists.spec.ts</code></td></tr>' +
            '</tbody></table></div>' +
            '<p>Cada mutación se aplicó al código fuente, se corrió <code>pnpm vitest run tests/unit/operator-contains.spec.ts</code> y se revirtió (<code>git status</code> limpio en <code>packages/</code>); sin mutar pasan los 8. Para M10 a M12, el antes es la suite sin los dos specs nuevos y el después, esos dos specs. Suite unitaria completa con los tres specs: 1305 pasan y 1 fallo esperado.</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19-matriz',
          html: '<p>M9 ya no pasa inadvertida: la atrapa la unitaria nueva. Los doce operadores documentados tienen su propio <code>operator-*.spec.ts</code>; <code>truthy</code> con arreglo (M11), que no atrapaba ninguna prueba, queda fijado.</p>',
        },
      ],
    },
    {
      code: 'INV-02',
      title:
        'Dos afirmaciones de data-source.md no tienen prueba y no se pudieron probar con una mutación',
      sev: 'optim',
      cat: 'pruebas',
      st: 'corregido',
      stLabel: 'Corregido en #192, con BUG-03',
      audit: 'test-audit-2026-11-19-matriz',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/docs/fields/data-source.md</code>: que dos campos con el mismo origen comparten un pedido y su caché, y que un <code>select</code> deshabilitado con origen remoto y valor objeto muestra ese objeto como única opción.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Ninguna prueba las nombra: <code>tests/e2e/select.spec.ts:127</code> cubre un <code>select</code> bloqueado con origen arreglo, no remoto, y nadie cuenta los pedidos de dos campos con el mismo origen. La primera depende de la clave de SWR, que no tiene un punto de mutación simple en el código propio; la segunda no se mutó en esta corrida.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>En la próxima corrida: localizar el código del <code>select</code> deshabilitado con valor objeto y mutarlo; para el pedido compartido, una e2e que cuente las peticiones con <code>page.route</code> y una mutación que cambie la clave de <code>useSWR</code> en <code>use-fetch.ts</code>.</p>',
        },
        {
          label: 'Prueba',
          audit: 'test-audit-2026-11-19-matriz',
          html: "<p>Dos casos nuevos en <code>tests/e2e/select.spec.ts</code>, sobre <code>/</code> con <code>inject</code> y el origen respondido por <code>page.route</code>:</p><ul><li><b>A</b>, <code>:211</code> <i>should share one request between two selects with the same source</i>: dos <code>select</code> con el mismo <code>source</code> relativo; abre cada uno, espera la opción y cuenta los pedidos de la ruta. La afirmación se cumple: 1 pedido.</li><li><b>B</b>, <code>:164</code> <i>should display the object value of a disabled select with a remote source</i>: <code>disabled</code>, <code>defaultValue</code> <code>{ value: 'banana', label: 'Banana' }</code> y un origen remoto. La afirmación <b>es falsa</b> en el cliente: el disparador queda vacío (0 pedidos, como dice la página, pero sin opción). Queda como <code>test.fail</code> con <code>// Audit BUG-03</code>.</li></ul>",
        },
        {
          label: 'Evidencia',
          audit: 'test-audit-2026-11-19-matriz',
          html: "<p>Antes de escribir la prueba se corrió cada afirmación en Chromium contra <code>main</code> en <code>afc8a06</code>: A pasa, B falla con <code>Received string: &quot;&quot;</code>. Para B, un script con <code>tsx</code> sobre el código fuente: <code>resolveSource(field, { value: 'banana', label: 'Banana' })</code>, lo que le pasa el cliente, da <code>undefined</code>; <code>resolveSource(field, { fruit: {...} })</code>, un registro, da <code>[{ value: 'banana', label: 'Banana' }]</code>. Con una corrección de sondeo (el cliente le pasa <code>{ [field.name]: value }</code>, revertida) B pasa, así que falla solo por BUG-03. Los dos casos, con B como fallo esperado: 162 de 162 en Chromium, Firefox y WebKit con <code>--repeat-each=3</code> y <code>--retries=0</code>, 4 workers, <code>next dev</code> propio en el puerto 3241.</p>",
        },
        {
          label: 'Mutaciones',
          audit: 'test-audit-2026-11-19-matriz',
          html: '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Caso nuevo</th><th>Resto</th></tr></thead><tbody><tr><td>MA <code>use-fetch.ts:21</code>: la clave de <code>useSWR</code> pasa de <code>buildSource(...)</code> a ese origen con <code>headers: { \'X-Mutant\': useId() }</code>, una clave por campo</td><td>A falla: <code>Expected: 1</code>, <code>Received: 2</code></td><td>pasan las otras 764 e2e de Chromium; B falla igual, por BUG-03 (4,1 min, 4 workers, carga 7,7 a 24)</td></tr><tr><td>MB <code>build.ts:15</code> (<code>buildOptions</code>): <code>return [current]</code> → <code>return undefined</code>, sobre la corrección de sondeo</td><td>B falla</td><td>pasan las otras 34 de <code>select</code>, <code>option-not-offered</code> y <code>options-written</code>; fallan 2 unitarias (<code>build.spec.ts</code> y <code>helper/input.spec.ts</code>), que llaman a <code>buildOptions</code> con un registro</td></tr></tbody></table></div><p>Sin la corrección de sondeo, MB no la atrapa ninguna e2e: BUG-03 ya deja el <code>select</code> vacío. Cada mutación se aplicó al código fuente con <code>pnpm build</code>, verificación de que el bundle de <code>dist</code> la contenía y reinicio del servidor; se revirtió y se reconstruyó (<code>git status</code> limpio en <code>packages/</code>).</p>',
        },
        {
          label: 'Corrección',
          audit: 'test-audit-2026-11-19-matriz',
          html: '<p>Las dos afirmaciones tienen prueba: A la protege el caso nuevo, que MA demuestra; B, falsa, queda fijada como fallo esperado y pasa a BUG-03.</p>',
        },
      ],
    },
    {
      code: 'BUG-03',
      title:
        'Un select deshabilitado con origen remoto y valor objeto se ve vacío en el cliente, no con ese objeto como única opción',
      sev: 'mejora',
      sevNote: 'contradice la documentación',
      cat: 'contrato',
      st: 'corregido',
      stLabel: 'Corregido en #192',
      audit: 'test-audit-2026-11-19-matriz',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-data-source.ts:13</code> llama a <code>resolveSource(field, value)</code> con el valor del propio campo; <code>buildOptions</code> (<code>packages/luna-core/src/util/build.ts:13</code>) lo lee como un registro, por el nombre del campo: <code>values?.[field.name]</code>. La entrada de servidor (<code>server/component/input.tsx:28</code>) le pasa un registro.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p><code>docs/fields/data-source.md</code> dice que un <code>select</code> deshabilitado con origen remoto y valor objeto muestra ese objeto como única opción, para que una selección guardada se lea en un formulario que no se edita. En el cliente, <code>{ value: 'banana', label: 'Banana' }['fruit']</code> es <code>undefined</code>: el campo no pide nada y no tiene opciones, y el disparador queda vacío.</p>",
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/select.spec.ts:164</code> <i>should display the object value of a disabled select with a remote source</i>, como <code>test.fail</code> con <code>// Audit BUG-03</code>. Al corregirlo se quita el <code>.fail</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Ver INV-02: el caso falla en Chromium, Firefox y WebKit; con la corrección de sondeo (el cliente le pasa <code>{ [field.name]: value }</code>, revertida) pasa, y la mutación de <code>buildOptions</code> lo vuelve a romper. Las unitarias de <code>buildOptions</code> pasan porque le dan un registro, no lo que le da el cliente.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que el cliente le dé a <code>resolveSource</code> lo mismo que el servidor, o que <code>buildOptions</code> reciba el valor del campo y la entrada de servidor lo extraiga antes; una sola forma para los dos. Después, quitar el <code>.fail</code> y agregar una unitaria con lo que de verdad le llega.</p>',
        },
        {
          label: 'Corrección',
          html: "<p><code>buildOptions</code> y <code>resolveSource</code> reciben el valor del propio campo, que es lo que el cliente ya les daba; la entrada de servidor saca la entrada del campo de su registro antes de llamarlas (<code>server/component/input.tsx</code>), con la misma búsqueda por nombre que hacía <code>buildOptions</code>. Las dos unitarias que pasaban un registro ahora pasan el valor del campo. Se quitó el <code>.fail</code> de <code>select.spec.ts:164</code>: pasa en Chromium, Firefox y WebKit (120 de 120 con <code>select</code>, <code>server-entry</code>, <code>option-not-offered</code> y <code>options-written</code>), y las 766 e2e de Chromium pasan. La entrada de servidor la fija <code>tests/e2e/server-entry.spec.ts</code> <i>should show the object value of a disabled select with a remote source</i>: la página <code>/server</code> declara un <code>select</code> deshabilitado con origen remoto, y el host le pasa <code>{ label: 'Colombia', value: 'co' }</code>. Para eso el <code>Select</code> del editor (<code>components/ui/wrapper/select.tsx</code>) declara <code>'use client'</code>, como el combobox y los chips: sin eso no se podía pintar desde un Server Component. Mutación: el servidor le pasa a <code>resolveSource</code> el registro entero en vez de la entrada del campo (<code>server/component/input.tsx</code>); falla solo ese caso, y pasan los otros 23 de <code>server-entry</code> y <code>select</code>. Con la corrección: 144 de 144 en los tres navegadores con <code>--repeat-each=2</code>, y 767 de 767 e2e de Chromium.</p>",
        },
      ],
    },
    {
      code: 'SEC-01',
      title:
        'Un valor interpolado en una descripción se lee como enlace markdown y aparece como enlace dentro del formulario',
      sev: 'mejora',
      cat: 'seguridad',
      st: 'corregido',
      stLabel: 'Corregido en #205',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/formatted-description.tsx:56</code>: <code>interpolateIfNeeded</code> resuelve <code>{value}</code> y el contexto, y después <code>formatMarkdown</code> (<code>packages/luna-react/src/lib/string.tsx:3</code>) busca <code>[texto](url)</code> en el resultado.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El orden hace que un valor sea markdown. Con la descripción <code>You entered: {value}</code>, escribir <code>[Verify your account](https://attacker.example/login)</code> pinta un <code>&lt;a href="https://attacker.example/login" target="_blank"&gt;</code> dentro del formulario. Lo mismo pasa con un <code>value</code> del host, un valor que escribe un evento o uno que llena un agente. La documentación dice que el título y la descripción toman enlaces markdown (<code>docs/structure/sections.md</code>), pero no que un valor también.</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>No es XSS: React 19 cambia un <code>javascript:</code> por una URL que lanza un error (comprobado con un valor del host). Sí es inyección de enlaces: quien controla un valor que se muestra en una descripción (un host que reenvía datos de terceros, una respuesta remota, un agente) puede poner un enlace con el aspecto del formulario, que se abre en otra pestaña.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/description-value-link.spec.ts :: is shown as text, not as a link</code>, en Chromium, Firefox y WebKit.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html:
            '<p>Las descripciones con marcadores se pintan con <code>formatTemplate</code> (<code>luna-core/src/util/string.ts</code>), el único lugar que junta interpolación, traducción y enlaces: lee los enlaces <code>[texto](url)</code> de la plantilla que escribió el autor y después resuelve cada marcador dentro del trozo donde está. Lo que da un marcador es siempre texto. La usan la descripción de campo y de columna (<code>description.tsx</code>) y el título y el mensaje de la ayuda plegable (<code>formatted-description.tsx</code>). Los títulos y descripciones de sección no se interpolan y no cambian.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Plantilla y valor</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td><code>You entered: {value}</code>, <code>[Verify your account](https://attacker.example/login)</code></td><td>un <code>&lt;a href="https://attacker.example/login"&gt;</code></td><td>el texto tal cual, sin enlace</td></tr>' +
            '<tr><td><code>See [the guide](https://docs.example.com) for {value}</code>, el mismo valor</td><td>dos enlaces</td><td>solo <i>the guide</i> es enlace; el valor es texto</td></tr>' +
            '<tr><td><code>[{context.name}]({context.profileUrl})</code></td><td>un enlace con los valores</td><td>igual: un enlace del autor puede llevar marcadores en su texto o su URL</td></tr>' +
            '</tbody></table></div>' +
            '<p><b>Traducción.</b> Sigue después de la interpolación, como documenta <code>docs/interpolation/overview.md</code>. Si el diccionario tiene una entrada para el texto resuelto, esa entrada la escribió el host y sus enlaces se leen. Documentado en <code>docs/interpolation/overview.md</code> (<i>Only the template makes links</i>).</p>' +
            '<p>Pruebas: se quitó el <code>.fail</code> de <code>tests/e2e/description-value-link.spec.ts :: is shown as text, not as a link</code> y se agregó <i>leaves the links the author wrote working</i>; 6 de 6 en Chromium, Firefox y WebKit. 5 casos de <code>formatTemplate</code> en <code>tests/unit/format-markdown.spec.ts</code> (valor como texto, enlace del autor, marcadores en texto y URL del enlace, traducción, texto vacío). 339 de 339 e2e de descripciones, interpolación, traducción, secciones y servidor en los tres navegadores; unitarias, lint, typecheck y knip en verde.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> SEC-01. <b>Crear primero:</b> la prueba de arriba. <b>Antes:</b> el valor escrito aparece como enlace en los tres navegadores. <b>Después:</b> se muestra como texto y los enlaces que escribió el autor siguen funcionando: leer el markdown de la plantilla antes de interpolar, o tratar lo que llega de un placeholder como texto. Documentarlo en <code>docs/interpolation/overview.md</code>. <b>Mejora esperada:</b> un valor no puede cambiar lo que el formulario enlaza.</p>',
        },
      ],
    },
    {
      code: 'BUG-01',
      title:
        'Un valor entra sin codificar en la URL de un origen remoto: R&D se envía como dept=R',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #203',
      sevNote: 'también de seguridad',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/handle/source-event.ts:22</code>: <code>interpolate(source.url, selected, options)</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un evento <code>source</code> arma la URL de otro campo con el valor de la opción elegida tal cual. Medido con <code>interpolate</code>: <code>/api/cities?country={value}</code> con <code>pe&amp;admin=1</code> da <code>?country=pe&amp;admin=1</code>, con <code>a b/c?d#e</code> manda un fragmento que el navegador no envía, y <code>/api/countries/{value}/cities</code> con <code>../../admin</code> cambia la ruta. Una plantilla que empieza con <code>{value}</code> y un valor <code>//attacker.example</code> cambia el host, y sin <code>remotePatterns</code> cualquier host está permitido.</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>Lo elegido suele salir de opciones escritas o de una respuesta remota, así que lo más probable es un pedido equivocado con datos legítimos (un departamento <code>R&amp;D</code>, una ciudad con espacio). Con una respuesta remota comprometida, el valor puede agregar parámetros, salir de la ruta o, al inicio de la plantilla, ir a otro host.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/unit/source-event.spec.ts :: handleSourceEvent values in a url &gt; should send a value with url syntax in it as one value</code>. Compara lo que lee el servidor (<code>searchParams</code>), no la codificación, porque las pruebas existentes esperan comas sin codificar (<code>amount=1,234,567</code>).</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html:
            '<p>La URL de un evento <code>source</code> se arma con <code>interpolateUrl</code> (<code>luna-core/src/util/string.ts</code>), el único lugar donde un valor entra en la URL: cada valor se codifica como componente con <code>encodeURIComponent</code>. El <code>body</code> no cambia; en un <code>GET</code> ya se codificaba al pasar a <code>searchParams</code>.</p>' +
            '<div class="table-wrap"><table><thead><tr><th>Plantilla y valor</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td><code>/api/people?dept={value}</code>, <code>R&amp;D</code></td><td><code>dept=R</code> y un parámetro <code>D</code></td><td><code>dept=R%26D</code>; el servidor lee <code>R&amp;D</code></td></tr>' +
            '<tr><td><code>/api/cities?country={value}</code>, <code>pe&amp;admin=1#top</code></td><td>agrega <code>admin</code> y un fragmento que no se envía</td><td>un solo parámetro, <code>country</code></td></tr>' +
            '<tr><td><code>/api/countries/{value}/cities</code>, <code>../../admin</code></td><td><code>/admin/cities</code></td><td><code>/api/countries/..%2F..%2Fadmin/cities</code></td></tr>' +
            '<tr><td><code>{value}/cities</code>, <code>//attacker.example</code></td><td>host <code>attacker.example</code></td><td><code>%2F%2Fattacker.example/cities</code>, relativa al mismo host</td></tr>' +
            '<tr><td><code>/api/cities/{value}</code>, <code>San Juan</code></td><td>espacio crudo</td><td><code>San%20Juan</code></td></tr>' +
            '</tbody></table></div>' +
            '<p><b>Plantilla que es solo un marcador</b> (<code>{url}</code>, un endpoint tomado entero de la opción, como en <code>tests/e2e/event.spec.ts</code>): el valor es la URL y se usa tal cual. No hay URL escrita alrededor que proteger, y codificarla rompería ese uso documentado. Se revisa contra <code>remotePatterns</code> como cualquier URL; sin <code>remotePatterns</code> se permite cualquier host, y la documentación pide listar los hosts. Cualquier texto alrededor, incluso <code>{url}/</code>, vuelve a codificar. Documentado en <code>docs/fields/data-source.md</code> y enlazado desde <code>docs/events/change.md</code>.</p>' +
            '<p>Las dos pruebas que esperaban comas sin codificar (<code>amount=1,234,567</code>, <code>n=1.234,5</code>) ahora comparan lo que lee el servidor (<code>searchParams</code>): la coma viaja como <code>%2C</code>. Pruebas: 6 casos en <code>tests/unit/source-event.spec.ts :: handleSourceEvent values in a url</code>, sin <code>.fails</code>; 5 fallaban antes de la corrección y el de <code>{url}</code> pasaba. 1311 unitarias, lint y typecheck en verde; 115 e2e con orígenes remotos en Chromium y <code>event</code> y <code>option-not-offered</code> en Firefox y WebKit, sobre <code>pnpm serve</code>. <code>knip</code> y <code>prettier:check</code> fallan igual que en <code>main</code> (S-01), sin hallazgos nuevos.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2.</b> BUG-01. <b>Crear primero:</b> la prueba de arriba, más un caso de ruta (<code>../</code>). <b>Antes:</b> <code>dept=R</code> y un parámetro <code>D</code> de más. <b>Después:</b> un valor en la consulta o en un segmento de la ruta se codifica como componente, y una plantilla que es solo <code>{value}</code> (un endpoint elegido de una lista) se decide aparte y se documenta en <code>docs/fields/data-source.md</code>. <b>Mejora esperada:</b> un valor no cambia la forma del pedido.</p>',
        },
      ],
    },
    {
      code: 'S-01',
      title:
        'knip y prettier:check fallan en main y CI no corre ninguno de los dos; knip además informa casi todo mal',
      sev: 'mejora',
      cat: 'código muerto',
      st: 'corregido',
      stLabel: 'Corregido en #206',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>.github/workflows/build-and-test.yml</code> (el job <code>lint</code> corre <code>pnpm run lint</code> y <code>pnpm run typescript</code>, nada más), <code>knip.ts</code>, y <code>packages/luna-react/tsconfig.json</code>, que resuelve <code>@luna-form/core</code> a <code>../luna-core/dist/types/index.d.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html:
            '<p><code>AGENTS.md</code> pide que pasen todos los checks, pero en <code>main</code> fallan dos, sin que nadie se entere:</p><ul>' +
            '<li><code>pnpm prettier:check</code> marca <code>tests/e2e/date-submission-default.spec.ts</code>, así desde <code>165caa2</code> (3/10).</li>' +
            '<li><code>pnpm knip</code> responde distinto según el estado del árbol: 5 avisos si no existe <code>packages/luna-core/dist</code> y 30 después de <code>pnpm build</code>, porque <code>luna-react</code> resuelve <code>@luna-form/core</code> a los <code>.d.ts</code> generados y <code>knip</code> deja de ver qué usa de las fuentes de <code>luna-core</code>.</li></ul>' +
            '<p>De los 29 exports y tipos que informa con el build hecho, 27 son falsos: se les quitó el <code>export</code> de a uno, reconstruyendo <code>luna-core</code> y <code>luna-react</code> cada vez, y los 27 rompen el build (<code>INPUTS</code>, <code>getLabelId</code>, <code>interpolateIfNeeded</code>, <code>listOptions</code>…). <code>Source</code> y <code>Operator</code>, que informa en los dos estados, son API pública que <code>luna-react</code> reexporta. Lo real está en S-02.</p>',
        },
        {
          label: 'Prueba',
          html: '<p>Medición: <code>pnpm knip</code> con y sin <code>packages/luna-core/dist</code>, la tabla de exports quitados de a uno (build, <code>tsc</code> de los tres paquetes y unitarias), y <code>pnpm prettier:check</code>.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html:
            '<p><b>Causa exacta:</b> <code>knip</code> resuelve con oxc, que lee el <code>paths</code> del tsconfig de <code>luna-react</code> antes que el <code>paths</code> de <code>knip.ts</code>; este solo se usa si el primero no resuelve. Por eso <code>paths</code> propios en <code>knip.ts</code> no alcanzan: con el build hecho, <code>@luna-form/core</code> sigue llegando a <code>dist/types/index.d.ts</code>. Lo que <code>knip</code> sí hace es mapear un archivo bajo <code>outDir</code> a su fuente bajo <code>rootDir</code>, y <code>luna-core</code> solo declaraba <code>declarationDir</code>.</p>' +
            '<ul><li><code>packages/luna-core/tsconfig.json</code>: <code>outDir: ./dist/types</code>, igual que <code>declarationDir</code>. Como solo se emiten declaraciones, no cambia ninguna salida: el <code>dist</code> de los dos paquetes, reconstruido con <code>--force</code>, es idéntico byte a byte. La resolución del build publicado no se toca.</li>' +
            '<li><code>Source</code> y <code>Operator</code> llevan <code>@public</code>, con el motivo en el comentario: son API pública que <code>luna-react</code> reexporta desde sus entradas, y <code>knip</code> no cuenta como uso una reexportación desde la entrada de otro workspace (<code>--trace-export</code> la marca con ✗).</li>' +
            '<li><code>tests/e2e/date-submission-default.spec.ts</code> formateado.</li>' +
            '<li>Job <code>lint</code>: <code>pnpm prettier:check</code> y <code>pnpm knip</code> antes de <code>lint</code> y <code>typescript</code>. Ninguno necesita build, y como <code>knip</code> da lo mismo en los dos estados, el orden no cambia su resultado. Localmente, 3,5 a 4 s y 1,1 s.</li>' +
            '<li>Un cambio solo de <code>audit/**</code> no corre CI (<code>paths-ignore</code>, #199), así que un <code>findings.js</code> sin formato recién se vería en el siguiente PR con código. <code>lint-staged</code> ahora formatea <code>audit/**/*.js</code>; los <code>.md</code> ya los formateaba.</li></ul>' +
            '<div class="table-wrap"><table><thead><tr><th>Check</th><th>Antes</th><th>Después</th></tr></thead><tbody>' +
            '<tr><td><code>pnpm knip</code> sin <code>luna-core/dist</code></td><td>2 avisos (<code>Source</code>, <code>Operator</code>)</td><td>0</td></tr>' +
            '<tr><td><code>pnpm knip</code> después de <code>pnpm build</code></td><td>27 avisos (17 exports, 10 tipos)</td><td>0</td></tr>' +
            '<tr><td><code>pnpm prettier:check</code></td><td>1 archivo</td><td>limpio</td></tr>' +
            '</tbody></table></div>' +
            '<p class="muted">El registro anotaba 5 y 30; S-02 (#177) ya había quitado los exports muertos reales. 1323 unitarias, lint y typecheck en verde.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5.</b> S-01. <b>Crear primero:</b> <code>pnpm knip</code> en un árbol sin build y en uno con build, que hoy dan 5 y 30. <b>Antes:</b> dos checks rojos en <code>main</code> que CI no corre. <b>Después:</b> <code>knip</code> resuelve <code>@luna-form/core</code> a las fuentes (por ejemplo, con <code>paths</code> propios en su config) y da lo mismo en los dos estados; <code>date-submission-default.spec.ts</code> formateado; y los dos checks como pasos del job <code>lint</code>. <b>Mejora esperada:</b> un export muerto o un archivo sin formato se ve en el PR que lo trae.</p>',
        },
      ],
    },
    {
      code: 'BUG-02',
      title:
        'resolveTarget mete el nombre de la lista en una regex sin escaparlo: tags[]/label apunta a otro campo y a[ lanza',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #178',
      sevNote: 'nombres con caracteres de regex',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-core/src/util/path.ts:8</code>: <code>new RegExp(`(^|.*\\.)(${parent}\\.\\d+\\.)`)</code>. Lo usan los eventos <code>state</code>, <code>value</code> y <code>source</code> en <code>use-input-core.ts:316</code>, <code>:484</code> y <code>:509</code>, y el esquema de las agent tools en <code>tool-schema.ts:761</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un destino de fila como <code>tags[]/label</code>, desde <code>tags[].0.flag</code>, resuelve a <code>label</code> del nivel de arriba en vez de <code>tags[].0.label</code>: el cambio cae en otro campo, o en ninguno. Lo mismo con <code>items(1)</code> o <code>a+</code>. Un nombre como <code>a[</code> es una regex inválida y <code>resolveTarget</code> lanza <code>SyntaxError</code>. <code>isTargetOf</code>, en el mismo archivo, compara segmentos como texto y no tiene el problema.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/unit/path.spec.ts :: should read a list name as written</code> y <code>:: should not throw on a list name that is no regex</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2.</b> BUG-02. <b>Crear primero:</b> las dos pruebas. <b>Antes:</b> <code>label</code> y <code>SyntaxError</code>. <b>Después:</b> <code>resolveTarget</code> busca el segmento por texto, como <code>isTargetOf</code>. <b>Mejora esperada:</b> un nombre de lista con corchetes, como los que usan muchos formularios HTML, funciona igual que cualquier otro.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html: '<p>Commit <code>fdb6758</code> en la rama <code>claude/bug-02-resolve-target</code>, desde <code>main</code>, integrado en el <a href="https://github.com/jonattanva/luna-form/pull/178">PR #178</a> (<code>c4db2d4</code>). <code>resolveTarget</code> compara segmentos como texto y conserva qué fila elige: la primera si el nombre empieza con la lista, la última en el camino si no. <b>Antes:</b> <code>label</code> para <code>tags[]/label</code>, <code>orderXlines.2.qty</code> para <code>order.lines/qty</code> y <code>SyntaxError</code> para <code>a[</code>. <b>Después:</b> <code>tags[].0.label</code>, <code>qty</code> y <code>a[.0.b</code>. <code>tests/unit/path.spec.ts</code> fija también el comportamiento que no cambia. Pasan build, lint, tipos, 1278 unitarias y las e2e de eventos relativos a una fila en los tres navegadores (87 corridas), según la sesión que lo hizo.</p>',
        },
      ],
    },
    {
      code: 'U-01',
      title:
        'El select del editor no le pasa aria-invalid ni aria-errormessage al botón que toma el foco, y ninguna e2e puede verificarlo',
      sev: 'optim',
      cat: 'a11y',
      st: 'corregido',
      stLabel: 'Corregido en #190',
      sevNote: 'banco de pruebas',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>apps/react-luna-editor/components/ui/wrapper/select.tsx:24</code>: <code>{...selectProps}</code> va a la raíz de Radix y <code>SelectTrigger</code> recibe solo <code>id</code>. Lo mismo en el combobox de zona horaria y en los chips (<code>wrapper/chips.tsx</code> toma solo los <code>aria-label*</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La librería entrega <code>aria-invalid</code> y <code>aria-errormessage</code> a cada input (<code>buildAriaAttributes</code>), como dice <code>docs/fields/custom-inputs.md</code>. Después de un envío fallido con 12 tipos de campo requeridos, los tienen el texto, número, email, textarea, fecha, hora, radio, checkbox y switch, pero no el select, la zona horaria ni los chips. El editor es el banco de las e2e y el ejemplo que se copia, así que hoy ninguna prueba puede comprobar el estado de error de esos controles.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/select-aria-invalid.spec.ts :: says it is invalid and where its message is</code>, en los tres navegadores.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5.</b> U-01. <b>Crear primero:</b> la prueba de arriba. <b>Antes:</b> el combobox sin los dos atributos. <b>Después:</b> los wrappers del editor pasan los atributos ARIA al elemento que toma el foco, y una prueba igual para la zona horaria y los chips. <b>Mejora esperada:</b> el estado de error de cada tipo de campo se puede probar.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html: '<p>Un solo commit en la rama <code>claude/youthful-carson-896dd3</code>, desde <code>main</code> (<code>876f23e</code>). Una función del editor, <code>splitAria</code> en <code>apps/react-luna-editor/lib/utils.ts</code>, separa los atributos <code>aria-*</code> que entrega el formulario del resto de las props, y cada wrapper los pone en el elemento que toma el foco: el botón del select, el input del combobox de zona horaria y el grupo de los chips. El nombre sigue saliendo del label (<code>aria-labelledby</code>) o de <code>advanced.aria</code>, y las demás props siguen yendo a la raíz. La librería no cambia. <b>Antes:</b> con el mensaje de error visible, ninguno de los tres controles tenía <code>aria-invalid</code> ni <code>aria-errormessage</code>; la prueba del select pasaba solo como fallo esperado, y las de zona horaria y chips fallaban sin la marca. <b>Después:</b> los tres los tienen, y <code>tests/e2e/select-aria-invalid.spec.ts</code> los comprueba sin <code>.fail</code>. Pasan <code>pnpm build</code>, <code>lint</code>, <code>typescript</code> y las unitarias, 273 e2e de estos controles en Chromium, Firefox y WebKit, y las 36 de <code>agent-tools.spec.ts</code> en Chromium. <code>knip</code> y <code>prettier:check</code> ya fallaban en <code>main</code> por archivos que este cambio no toca.</p>',
        },
      ],
    },
    {
      code: 'U-02',
      title: 'Después de un envío fallido el foco se queda en Submit',
      sev: 'optim',
      cat: 'a11y',
      st: 'corregido',
      stLabel: 'Corregido en #180',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p>El envío de <code>packages/luna-react/src/client/hook/use-form-action.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Con 12 campos requeridos vacíos, después del clic el foco sigue en el botón Submit. El aviso «There were validation errors submitting the form.» está en el <code>Alert</code> del editor, con <code>role="alert"</code>, así que se anuncia, pero quien usa teclado tiene que buscar el primer campo con error. La documentación no promete nada sobre el foco, así que es una decisión a tomar, no un incumplimiento.</p>',
        },
        {
          label: 'Prueba',
          html: '<p>Medición: <code>document.activeElement</code> después del envío, en Chromium, sobre <code>next start</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5.</b> U-02. <b>Crear primero:</b> decidir si el formulario mueve el foco al primer campo inválido, y escribirlo en <code>docs/forms/submit.md</code>. <b>Antes:</b> el foco en Submit. <b>Después:</b> lo que diga la documentación, con su prueba. <b>Mejora esperada:</b> menos pasos para corregir un envío con teclado.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html: '<p>Commit <code>2e0fc61</code> en la rama <code>claude/brave-boyd-aee2b6</code>, desde <code>main</code>, integrado en el <a href="https://github.com/jonattanva/luna-form/pull/180">PR #180</a> (<code>8df8ac5</code>). Cuando la validación frena un envío, el foco pasa al campo del primer error en el orden de la página, como hace el navegador con su propia validación. El campo se encuentra por el <code>id</code> que nombra su label y, si no, por el <code>aria-errormessage</code>; un control que no toma el foco (un grupo de botones) se lo da al primero de adentro; un campo en una sección o fila colapsada recibe el foco cuando se abre lo que lo contiene. Si el foco estaba fuera del formulario, no se mueve, y un error que devuelve la acción no mueve nada. <b>Antes:</b> el foco en Submit. <b>Después:</b> el foco en el primer campo con error. Documentado en <code>docs/forms/submit.md</code>, con la prueba <code>tests/e2e/failed-submit-focus.spec.ts</code>. Según la sesión que lo hizo, pasan todos los checks y las 135 e2e relacionadas en Chromium, Firefox y WebKit.</p>',
        },
      ],
    },
    {
      code: 'S-02',
      title:
        'Los tipos Apply y Submission se exportan sin que nadie los importe',
      sev: 'optim',
      cat: 'código muerto',
      st: 'corregido',
      stLabel: 'Corregido en #177',
      audit: 'audit-2026-11-19',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-apply.ts:26</code> (<code>Apply</code>) y <code>packages/luna-react/src/client/lib/agent-host.ts:70</code> (<code>Submission</code>). <code>knip</code> informa además <code>@types/react-dom</code> como devDependency sin uso de <code>luna-react</code>, que no se verificó.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Sin el <code>export</code>, el build de los dos paquetes, <code>tsc</code> de <code>luna-core</code>, <code>luna-react</code> y el editor, y las 1257 unitarias pasan. Son los únicos 2 de los 29 que informa <code>knip</code> con los que pasa eso (ver S-01).</p>',
        },
        {
          label: 'Prueba',
          html: '<p>Medición: quitar el <code>export</code> de a uno y correr build, <code>tsc</code> y unitarias.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5.</b> S-02, junto con S-01. <b>Antes:</b> 2 exports sin uso. <b>Después:</b> sin <code>export</code>, y <code>@types/react-dom</code> quitado si <code>luna-react</code> compila sin él.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-19',
          html: '<p>Commit <code>a3d5139</code> en la rama <code>claude/s-02-unused-exports</code>, desde <code>main</code> en <code>1df3fd4</code>, integrado en el <a href="https://github.com/jonattanva/luna-form/pull/177">PR #177</a> (<code>3496fc9</code>). <code>Apply</code> y <code>Submission</code> dejan de exportarse, y <code>@types/react-dom</code> sale de <code>luna-react</code> (el editor conserva el suyo). <b>Antes:</b> <code>knip</code> los informaba con y sin build. <b>Después:</b> no los informa en ninguno de los dos estados. El JavaScript construido es idéntico byte a byte (10 archivos, mismo md5 antes y después); cambian solo los <code>.d.ts</code>. Pasan build, <code>pnpm lint</code>, <code>pnpm typescript</code> y las 1268 unitarias, con una instalación limpia: una primera prueba falló al construir el editor (<code>tslib</code> sin resolver) porque <code>pnpm remove</code> dejó los enlaces a medias, y con <code>node_modules</code> nuevo pasa. Sin e2e: no cambia nada de lo que corre en el navegador.</p>',
        },
      ],
    },
    {
      code: 'AG-01',
      title:
        'Un _fill o un _submit que espera aprobación escribe o envía en el item que se abrió mientras esperaba, y responde que fue el anterior',
      sev: 'crit',
      cat: 'agentes',
      st: 'corregido',
      stLabel: 'Corregido en c61fe00',
      audit: 'audit-2026-11-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/agent-tools.ts:613</code> (<code>queued</code>): <code>acted = host.getTarget()</code> y <code>host.isRetargeted()</code> se leen una vez, antes de <code>run</code>. <code>run</code> espera a <code>allow</code> en <code>:810</code> (fill) y <code>:1316</code> (submit), y después escribe o envía sin volver a mirar el item.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Un formulario con <code>agent.target: 'A'</code> y <code>allow</code>, que el host usa para el item abierto. El agente lee A y pide un fill. Mientras la persona tiene la aprobación delante, abre B, y luego aprueba. El fill escribe en B el valor pensado para A (el campo de B queda en <code>Alpha, renamed</code>) y responde <code>{ ok: true, target: 'A' }</code>. Con <code>_submit</code> pasa lo mismo: se envían los valores de B y la respuesta dice <code>target: 'A'</code>. Es justo lo que <code>target</code> vino a impedir, en el caso en que una persona tiene más tiempo para cambiar de item: <code>allow</code> espera hasta 5 minutos. Y contradice <code>docs/agents/tools.md</code>: «Every answer, of every tool, has <code>target</code>: the item the call acted on».</p>",
        },
        {
          label: 'Prueba',
          html: "<p><code>tests/e2e/agent-tools.spec.ts</code> :: <code>should not fill the item opened while the fill waited for approval</code> y <code>should not submit the item opened while the submit waited for approval</code>, sobre <code>/reactive</code> con <code>host.items</code> y <code>window.__lunaAllow</code>, marcadas <code>test.fail</code>. Sin la marca fallan por la razón que dicen, con <code>{ ok: true, target: 'A' }</code> donde se espera <code>target_changed</code>, en Chromium, Firefox y WebKit sobre <code>next dev</code>.</p>",
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-26',
          html: "<p>Commit <code>c61fe00</code> en <code>claude/ag-01-approval-target-e1a52e</code>, sobre <code>ead2777</code>, sin push. <code>queued</code> le pasa a cada herramienta un <code>ask</code> ligado a la llamada, que después del sí de <code>allow</code> comprueba que el item abierto sigue siendo el del inicio de la llamada; si cambió, rechaza con <code>target_changed</code> y la respuesta nombra el item abierto ahora. Un submit rechazado así retira su <code>awaiting_approval</code>. El <code>message</code> pasa a decir «than the one this call was meant for», y <code>docs/agents/tools.md</code> lo cuenta en «A form that edits one item of several» y «Waiting for a person». <b>Antes:</b> las dos pruebas fallaban con <code>{ ok: true, target: 'A' }</code> y B quedaba con <code>Alpha, renamed</code>. <b>Después:</b> responden <code>{ code: 'target_changed', ok: false, target: 'B' }</code>, B conserva <code>Beta</code> y no se envía nada; un caso nuevo cubre al agente que lee B durante la espera. Mutaciones: con solo <code>isRetargeted</code> falla ese caso, y sin retirar la espera fallan los dos del submit. Pasan 1450 unitarias, 809 e2e de Chromium y chromium-webmcp sobre <code>next dev</code>, 1588 de Firefox y WebKit sobre <code>next start</code> y 13 presupuestos de render. Bundle con build limpio: total 429,2 de 450 kB, principal 32,5 de 50 kB gzip, chunk de agent tools 15,5 de 25 kB gzip.</p>",
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2.</b> AG-01. <b>Crear primero:</b> las dos pruebas de arriba, sin <code>.fail</code>. <b>Antes:</b> el item se comprueba antes de <code>allow</code>, y la respuesta lleva el item de ese momento. <b>Después:</b> la misma comprobación, en el único lugar donde vive, se hace también cuando <code>allow</code> respondió y antes de escribir o enviar, y la respuesta lleva el item sobre el que actuó de verdad; una aprobación para A no escribe en B. <b>Mejora esperada:</b> ningún valor cae en un item que el agente no leyó, y la frase de <code>tools.md</code> vuelve a ser cierta.</p>',
        },
      ],
    },
    {
      code: 'SEC-02',
      title:
        'Un nombre de campo que empieza por un miembro heredado (toString.1) tumba la página al enviar',
      sev: 'mejora',
      sevNote: 'la página entera cae, pero solo con nombres poco comunes',
      cat: 'seguridad',
      st: 'corregido',
      stLabel: 'Corregido en ead2777',
      audit: 'audit-2026-11-26',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/list-store.ts:137</code> (<code>translateRows</code>): <code>const list = mounted[key]</code> sobre <code>mountedListsAtom</code>, un registro con prototipo (<code>createAtomStore</code> parte de <code>{}</code>). Lo llaman <code>use-form-action.ts:196</code> (<code>byRowId</code>, en cada envío), <code>use-input-core.ts:106</code> y <code>agent-host.ts:370</code>, <code>:372</code>, <code>:585</code>, <code>:659</code> y <code>:668</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Para un nombre como <code>constructor.0</code>, <code>toString.1</code> o <code>hasOwnProperty.0.x</code>, <code>mounted[key]</code> devuelve el miembro heredado, que no tiene <code>items</code>, y <code>translateRows</code> lanza <code>TypeError: Cannot read properties of undefined</code> en vez de dejar el nombre como está. En el navegador, un formulario en <code>/</code> con un campo <code>toString.1</code> se rellena bien y al enviarlo la página entera cae («This page couldn’t load»). En <code>main</code> la función existía solo dentro de <code>agent-host.ts</code>; esta rama la mueve a <code>list-store.ts</code> y la pone en el camino de cada envío (<code>8229ce4</code>).</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>Bajo. No lee ni escribe nada del prototipo: solo lanza. Lo puede provocar quien escribe la definición, o una definición que llega de fuera, con un nombre de campo que empieza por un miembro de <code>Object.prototype</code> seguido de un número.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/unit/translate-rows.spec.ts</code> :: <code>should leave %s as written, as no list is there</code>, con <code>constructor.0</code>, <code>toString.1</code> y <code>hasOwnProperty.0.x</code>, marcada <code>test.fails</code>; sin la marca falla con el <code>TypeError</code>. El envío se comprobó con una prueba de una sola vez en Chromium sobre <code>next dev</code>, que no quedó en la suite.</p>',
        },
        {
          label: 'Corrección',
          audit: 'audit-2026-11-26',
          html: '<p>Commit <code>ead2777</code> en <code>claude/sec-02-own-lists-6ab655</code>, sobre <code>1122714</code>, sin push. <code>translateRows</code> lee <code>hasOwn(mounted, key) ? mounted[key] : undefined</code>, con el <code>hasOwn</code> de <code>luna-core/src/util/extract.ts</code>, ahora exportado (el paquete es privado). La guarda va en la función y no en el registro: un registro sin prototipo se pierde en cada <code>{ ...current }</code> de <code>createEntryAtom</code>, y así cubre las seis llamadas. <b>Antes:</b> la prueba fallaba con el <code>TypeError</code> en sus 3 casos, y enviar <code>toString.1</code> tumbaba la página. <b>Después:</b> 5 de 5, y la e2e nueva de <code>tests/e2e/form-action.spec.ts</code> envía <code>{"toString": ["Quarterly report"]}</code>, la misma forma que un <code>notes.1</code>; <code>constructor.0</code> ya no tumba la página y sigue fuera del envío con el aviso de <code>[Luna Form]</code> que documenta <code>docs/setup.md</code>. Pasan 1450 unitarias, 806 e2e de Chromium y chromium-webmcp, 1582 de Firefox y WebKit y 13 presupuestos de render.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1.</b> SEC-02. <b>Crear primero:</b> la prueba de arriba, sin <code>.fails</code>. <b>Antes:</b> <code>translateRows</code> lee <code>mounted[key]</code> con prototipo. <b>Después:</b> lee solo propiedades propias (<code>ownProperty</code>, como ya hacen <code>agent-tools.ts</code> y <code>extract.ts</code>), así que un nombre que no está en ninguna lista sale como entró. <b>Mejora esperada:</b> ningún nombre de campo tumba el envío.</p>',
        },
      ],
    },
    {
      code: 'R-LH1',
      title:
        'Una lista se dibuja con cada tecla del formulario aunque solo usa al montarse el valor que recibe',
      sev: 'optim',
      sevNote: 'medido: una fracción de un cuadro',
      cat: 'renders',
      st: 'corregido',
      stLabel: 'Corregido en claude/list-render-keystroke',
      audit: 'audit-pr224',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/component/slot/slot-base.tsx</code> (<code>SlotListField</code>): le pasa a la lista <code>value={props.value}</code>, el registro entero del host. <code>packages/luna-react/src/client/component/field/field-list.tsx</code>: <code>FieldList</code> no está envuelta en <code>memo</code>. <code>packages/luna-react/src/client/hook/use-field-list.ts</code>: ese <code>value</code> solo se lee al montar (<code>getInitialList</code> y el <code>useState</code> de <code>initialValue</code>).</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un host controlado devuelve el registro con cada tecla, el cuerpo del formulario se dibuja otra vez (lo que REN-2 permite: el dibujado se corta en el memo de cada campo) y <code>SlotListField</code> le pasa a la lista un <code>value</code> nuevo. Como <code>FieldList</code> no tiene <code>memo</code>, la lista se dibuja con su padre, una vez por tecla. Las filas no: <code>FieldListPreviewItem</code> está memorizada y ninguna se dibuja.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Una sonda temporal en <code>useFieldList</code>, sobre producción con sondas, Chromium, 3 corridas: escribiendo en la fila 11 de 20 con un host <code>nested</code> y <code>declared</code>, <code>list</code> 1 y <code>rowPreview</code>, <code>rowItem</code>, <code>render</code> y <code>schema</code> 0 por tecla; lo mismo en una lista anidada con vista previa. Igual en <code>main</code> y en la rama del PR #224.</p>',
        },
        {
          label: 'Costo',
          html: '<p>La tecla completa tarda de 0,3 a 0,6 ms en el mismo escenario, y el dibujado de la lista es una parte de eso, porque las filas se lo saltan. Un cuadro dura 16 ms.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/render-budget.spec.ts :: list-host-keystroke: a keystroke a controlled host hands back leaves a list alone</code>, con una sonda <code>list</code> nueva en <code>benchmark/render/probes.ts</code>: daba <code>list: 1</code> sobre <code>main</code>. <code>tests/e2e/list-visibility.spec.ts :: starts from the rows the host holds when a rule shows it again</code>: una lista que una regla oculta y vuelve a mostrar arranca con las filas que el host escribió mientras estaba oculta. Pasa en <code>main</code> y con la corrección; está para que nadie suba el corte a <code>ListGuard</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>FieldList</code> va envuelta en <code>memo</code> con una comparación que ignora solo <code>value</code> y compara el resto de sus props. 0 átomos nuevos (14). El corte va en <code>FieldList</code> y no más arriba: sin <code>keepValue</code>, <code>VisibilityGuard</code> desmonta la lista oculta, y al mostrarla otra vez la monta con el registro del último dibujado de <code>ListGuard</code>; fijado más arriba, volvería con uno viejo. En <code>slot-base.tsx</code> no se puede fijar porque lo comparte el formulario de servidor, que no tiene <code>useState</code>.</p><div class="table-wrap"><table><thead><tr><th>Por tecla, host controlado</th><th>Antes</th><th>Después</th></tr></thead><tbody><tr><td><code>list</code>, escribiendo fuera de una lista de 30 filas</td><td>1</td><td>0</td></tr><tr><td><code>list</code>, escribiendo en una fila de una lista anidada de 20</td><td>1</td><td>0</td></tr><tr><td><code>ListGuard</code> y <code>List</code></td><td>1</td><td>1</td></tr><tr><td>Filas y campos</td><td>0</td><td>0</td></tr><tr><td>Tiempo ocupado, 30 filas (mediana)</td><td>0,3–0,4 ms</td><td>0,3 ms</td></tr><tr><td>Tiempo ocupado, 200 filas (mediana)</td><td>1,0–1,1 ms</td><td>1,0 ms</td></tr></tbody></table></div><p>Producción con sondas, Chromium, 3 corridas iguales, carga 2,8–5,1. <b>Mutaciones:</b> <code>memo</code> sin la comparación, o comparando también <code>value</code>, hacen fallar el presupuesto; el corte subido a <code>ListGuard</code> hace fallar el caso de la lista que vuelve a mostrarse; una comparación que lo da todo por igual hace fallar <code>definition-swap.spec.ts :: should require a field in a list row made required in place</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p>Si un día vale la pena: que la lista lea su valor inicial una sola vez en vez de recibirlo como prop en cada dibujado, y envolver <code>FieldList</code> en <code>memo</code>. <b>Crear primero:</b> un presupuesto <code>@render</code> que cuente el dibujado de la lista por tecla con un host controlado. <b>Cuidado:</b> <code>ListProps</code> la comparte el formulario de servidor (<code>server/component/list-slot.tsx</code>). <b>Mejora esperada:</b> 0 dibujados de la lista por tecla.</p>',
        },
      ],
    },
    {
      code: 'BUG-DK1',
      title:
        'Con un host que pasa su valor por withDeclaredFields, una clave que nunca se guardó no se llena al abrir el formulario: onlyIfTargetEmpty la toma por vaciada',
      sev: 'mejora',
      sevNote:
        'lo trajo 0.1.8; el paso queda pidiendo configuración hasta que alguien escriba la clave',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/declared-key-never-stored',
      audit: 'audit-2026-12-18-stack',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>, <code>carries</code>: decide si el registro del host tiene la clave con <code>resolveEntry(...).found</code>. <code>withDeclaredFields</code> escribe como <code>undefined</code> cada campo que el valor no trae, también dentro de las filas de una lista, y eso cuenta como encontrado.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Desde 0.1.8, al abrir el formulario o cuando el host escribe, una regla <code>value</code> con <code>onlyIfTargetEmpty</code> no llena un destino que el host tiene vacío, para que una clave que alguien vació no vuelva sola. Un host que pasa su valor por <code>withDeclaredFields</code>, como pide la documentación, nombra con <code>undefined</code> las claves que nunca guardó, y esas también quedaban vacías para siempre.</p><p>Visto al subir luna-flow a 0.1.8: un borrador guardado antes de que llegara la copia de la etiqueta abre el webhook con «Technical key» vacío, el resumen vacío y el aviso de configuración. Con 0.1.6 y 0.1.7, las dos pruebas de recarga de luna-flow pasan; con 0.1.8 fallan 6 de 6 en Chromium y en Firefox. Con <code>carries</code> mutado para ignorar <code>undefined</code>, el mismo borrador abre con <code>customeremail</code> y las tres specs del webhook de luna-flow pasan en Chromium.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/value-event-autofill.spec.ts :: a key never stored is filled when the form opens, with every field named</code>, que fallaba antes del arreglo (recibía <code>""</code>). <code>a key emptied by hand is reported empty, not absent</code> fija que una clave vaciada llega al host como <code>\'\'</code>, que con <code>a key stored empty stays empty when the form opens</code> sostiene lo que arregló 0.1.8.</p>',
        },
        {
          label: 'Corrección',
          html: "<p><code>carries</code> cuenta una clave como guardada solo si su valor no es <code>undefined</code>: <code>undefined</code> es lo que escribe <code>withDeclaredFields</code> para una clave que el host nunca guardó, y lo que un registro leído de JSON deja fuera. Una clave guardada como <code>''</code> sigue contando como vaciada. 0 átomos nuevos (14).</p>",
        },
      ],
    },
    {
      code: 'BUG-ED1',
      title:
        'Al quitar una fila se pierde otra si el host contesta con tantas filas como había antes',
      sev: 'crit',
      sevNote:
        'Regresión de la #236. Le pasa a un host que guarda cada aviso por su ruta, como hace set de lodash',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/late-echo.ts</code>, <code>findAnswered</code>: entre los avisos con el mismo número de filas elige el que más tiene en común, aunque lo común sea cero. Lo usa <code>readAnswer</code> en <code>packages/luna-react/src/client/hook/use-host-rows.ts</code>, que ya no existe.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Hay tres filas A, B, C y se quita A. La lista avisa las filas nuevas y también <code>items.2.label</code> sin valor, el nombre de la fila que ya no está. Un host que escribe cada aviso por su ruta vuelve a crear ahí una fila vacía y entrega B, C y una vacía.</p><p>La lista ve tres filas, las toma por las tres de antes que el host devuelve tarde, y cada fila lee el valor de la siguiente: la persona ve y envía C y una en blanco. B se pierde.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: stay as they were when the host builds the one removed again</code><br><code>tests/unit/host-value-store.spec.ts :: says which rows the host has once it has answered them all, one by one</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba pasa con la librería de main y falla en la #236 y en la cima, #239: <b>nuevo en la #236 y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Quitar la primera de tres: main muestra y envía B, C; la #236 y la cima, C y una en blanco. Quitar la de la mitad: A, C contra A y una en blanco. Quitar dos seguidas: queda C en main y nada en las otras dos. Quitar la última no falla en ninguna.</p><p>Repetido con una librería de verdad, <code>set</code> de <code>es-toolkit/compat</code> 1.54.0, el reemplazo de <code>lodash</code>: el host queda con B, C y una vacía, y se ve y se envía lo mismo que arriba. El banco <code>/reactive</code> no lo enseña porque su función ignora un vacío que apunta a una fila que no existe, igual que la de luna-flow.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que un aviso solo cuente si algo de lo que llega coincide con él. Probado solo con las pruebas de unidad: con <code>most &gt; 0</code> en el filtro, la de este hallazgo pasa y las que ya había siguen pasando; el archivo quedó como estaba.</p><p>Por lectura, sin probarlo: no alcanza si las filas comparten algún valor, porque eso ya cuenta como algo en común. Haría falta comparar también con las filas que la lista tiene ahora.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>.</p><p>La causa era la misma en BUG-ED1, BUG-ED2, BUG-ED3, BUG-ED4, BUG-ED6, BUG-ED10, INV-EP1 y R-ED1: cada campo y cada lista decidía por su cuenta si lo que entrega el host contesta un aviso o es algo suyo, con reglas distintas. Ahora se decide en un solo sitio, <code>tellHost</code> y <code>hearAnswers</code>, en <code>packages/luna-react/src/client/lib/host-value-store.ts</code>. Se anota todo lo que se le dice al host, con el nombre que él usa, y lo que entrega se compara con eso. Una respuesta no le llega a ningún campo ni a ninguna lista; solo les llega lo que el host dice por su cuenta.</p><p>Al quitar una fila, además, los nombres que se quedan sin fila se avisan antes que la lista y no después: así un host que guarda cada aviso por su ruta termina con las filas que hay y ninguna en blanco. Es un cambio para todo el que use la librería, y está en <code>setup.md</code> y en el registro de cambios.</p><div class="table-wrap"><table><thead><tr><th>Recorridos al azar que salen mal, de 108</th><th>Cuántos</th></tr></thead><tbody><tr><td><code>main</code></td><td>102</td></tr><tr><td>#236 como estaba</td><td>83</td></tr><tr><td>#236 ahora</td><td>0</td></tr></tbody></table></div><p>Cada recorrido son 24 acciones de agregar, quitar y escribir, con un host que guarda cada aviso por su ruta y contesta al momento o tarde. Son las mismas en las tres versiones. Con uno que contesta tarde y de uno en uno, de 19.500 recorridos terminan mal 3.769 en <code>main</code>, 8 en #236 como estaba y 4 ahora: los 4, de un host plano con listas dentro de las filas.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED1).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> el número de filas basta para tomar la respuesta por una vieja.</li><li><b>Después:</b> solo cuenta un aviso que se parezca a lo que llegó más que las filas de ahora.</li><li><b>Mejora esperada:</b> quitar una fila nunca se lleva otra.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED2',
      title:
        'El formulario entero desaparece si las filas guardan una referencia a su registro',
      sev: 'mejora',
      sevNote:
        'Regresión de la #236. Solo con filas que se refieren a sí mismas en círculo',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-host-rows.ts</code>, que ya no existe, <code>readAnswer</code>: <code>deepEqual(rows, seenRowsRef.current)</code> compara las filas del host completas, no solo los campos que la lista declara.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un host puede tener en cada fila una clave que apunta de vuelta al registro donde está. La segunda vez que entrega filas nuevas, la comparación entra en ese círculo, falla y el formulario deja de dibujarse.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: can refer back to the record they are in</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba pasa con la librería de main y falla en la #236 y en la cima, #239: <b>nuevo en la #236 y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>En la página queda un error y no hay ningún campo del formulario.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Comparar solo los campos que la lista declara, o usar la comparación de la misma librería que admite referencias en círculo.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. La lista ya no compara filas enteras para saber si el host contesta, solo cuántas son. Donde sí las compara, para reconocer las que vuelven, mira los campos que declara (<code>isSameRows</code>). <b>Antes:</b> a la segunda entrega no quedaba ningún campo en pantalla. <b>Después:</b> se ven los valores nuevos.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED2).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> se comparan las filas enteras.</li><li><b>Después:</b> se comparan los campos declarados.</li><li><b>Mejora esperada:</b> lo que el host guarde de más en una fila no puede tumbar el formulario.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED3',
      title:
        'Agregar una fila borra en el host un campo oculto que trajo una definición nueva',
      sev: 'mejora',
      sevNote: 'Regresión de la #236',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/compose-list-value.ts</code>, <code>readLeaf</code>: cuando el campo no tiene nada guardado ya no devuelve el valor con el que abrió. <code>seedInitialValues</code>, en <code>packages/luna-react/src/client/hook/use-field-list.ts</code>, guarda esos valores una sola vez, al montar.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El host cambia la definición y la lista gana un campo con <code>hidden: true</code>, por ejemplo el <code>id</code> de cada fila. Como no está en pantalla, nadie guardó su valor. Al agregar o quitar una fila, la lista avisa todas con ese campo sin valor y el host pierde el <code>id</code> de cada una.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: keep what the host had all along under a hidden field a new definition brings</code> y <code>:: keep what the host gives with it under a hidden field a new definition brings</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba pasa con la librería de main y falla en la #236 y en la cima, #239: <b>nuevo en la #236 y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>También con las filas plegadas. No pasa si el campo estaba oculto desde el principio, ni si uno que ya existía cambia entre oculto y visible.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Guardar los valores de los campos que trae una definición nueva igual que al montar, solo los que no estaban, para que uno vaciado no vuelva.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. Lo que el formulario no tiene de una fila lo lee del host en ese momento, y no de una copia que se guardaba al montar. <b>Antes:</b> al agregar una fila, el host recibía las demás sin su <code>id</code>. <b>Después:</b> cada una va con el suyo, lo tuviera ya el host o llegue con la definición.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED3).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> los valores se guardan solo al montar.</li><li><b>Después:</b> también los de un campo que aparece después.</li><li><b>Mejora esperada:</b> el host no pierde datos que nadie tocó.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED4',
      title:
        'Lo que el host deshace con el campo guardado y oculto no se ve al mostrarlo',
      sev: 'mejora',
      sevNote:
        'Regresión de la #236. Solo con keepValue y un host que contesta tarde',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>onEntryChange</code> e <code>isLateEcho</code>: mientras el campo está guardado no oye al host, y al volver compara lo que encuentra con avisos que el host ya había contestado.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un campo con <code>keepValue</code> pasa por «one» y «two» y una regla lo oculta. El host contesta todo y después deshace a «one». Al mostrarlo sigue en «two»: ese «one» se toma por una respuesta atrasada.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts :: by an undo stays out when the field that keeps its value is shown again</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba pasa con la librería de main y falla en la #236 y en la cima, #239: <b>nuevo en la #236 y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>La prueba que trae la #236 para este caso cubre solo un campo sin <code>keepValue</code>. Si pasa también en filas plegadas o en listas con <code>keepValue</code>: sin comprobar.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que el campo dé por contestados sus avisos cuando el host los contesta aunque esté guardado, o al volver tome como del host cualquier valor distinto del último que avisó.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. Las respuestas se leen también mientras el campo no está a la vista, así que lo que el host deshace entre tanto es suyo. <b>Antes:</b> seguía en «two». <b>Después:</b> «one». En una lista entera con <code>keepValue</code> pasaba lo mismo, también en <code>main</code>, y también queda bien: <code>tests/e2e/list-host-rows.spec.ts :: are the ones left when a list that keeps them is shown again</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED4).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> los avisos quedan pendientes mientras el campo está oculto.</li><li><b>Después:</b> se dan por contestados cuando el host contesta.</li><li><b>Mejora esperada:</b> deshacer funciona aunque el campo no esté a la vista.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED5',
      title:
        'Una fila agregada tras cambiar de registro avisa el id del registro anterior',
      sev: 'mejora',
      sevNote: 'Falsifica un dato que nadie ve en pantalla',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>: la lista solo toma las filas del host cuando cambia cuántas son. Con el mismo número cada campo sigue el suyo, pero uno oculto no está en pantalla para seguirlo.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El formulario abre un registro con una fila y un <code>id</code> oculto, <code>a1</code>. El host entrega otro registro, también de una fila, con <code>z9</code>. Al agregar una fila, la lista avisa la primera con <code>a1</code>. Si el host guarda eso, le cambia el <code>id</code> por el de otro registro.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: are reported with their own hidden values once the host changes the record</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>También se pierde el <code>id</code> si el registro llega tarde con una sola fila, o si el host los da después de guardar. Con dos filas que llegan tarde sale bien, porque cambia el número.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Tomar del host los campos que no están en pantalla cada vez que entrega filas, aunque sean las mismas.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED5).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> los campos ocultos se quedan con el valor del primer registro.</li><li><b>Después:</b> siguen al host como los visibles.</li><li><b>Mejora esperada:</b> cada fila se avisa con sus propios datos.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED6',
      title:
        'El valor inicial vuelve sobre lo borrado si el host tenía un vacío y responde quitando la clave',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>standsOverDefault</code>: si el host tenía un vacío y ahora no nombra el campo, lo lee como un reinicio, sin mirar que es la respuesta al último aviso del propio campo.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>El host guarda <code>size: null</code> y el campo muestra su valor inicial, M. La persona lo borra, el host lo guarda quitando la clave, y M vuelve a la pantalla y se envía.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts :: stays out when the host drops the blank it opened with</code></p>',
        },
        {
          label: 'Evidencia',
          html: "<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Si el host tenía <code>''</code> en vez de <code>null</code>, falla en main y en la #236 y ya no en la cima. Pasa también en filas: con un host atrasado que quita las claves vacías, vaciar un campo y quitar una fila de arriba devuelve el valor inicial cuando se pone al día.</p><p>La documentación dice las dos cosas en <code>fields/input.md</code>: que devolverlo sin valor no pide el valor inicial, y que dejar fuera un vacío que tenía sí lo pide.</p>",
        },
        {
          label: 'Propuesta',
          html: '<p>Preguntar primero si lo que llega contesta el último aviso del campo. Si lo contesta, no es un reinicio. Hoy <code>takeEcho</code> solo dice si es una respuesta atrasada.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. El vacío con que el host contesta es una respuesta, lo guarde como lo guarde, y al campo no le llega. <b>Antes:</b> M volvía a la pantalla y se enviaba. <b>Después:</b> el campo sigue vacío. El valor inicial vuelve cuando el host quita después el vacío que guardó, que es lo que dice <code>fields/input.md</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED6).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> un vacío que desaparece siempre es un reinicio.</li><li><b>Después:</b> no lo es si contesta lo que el campo acaba de avisar.</li><li><b>Mejora esperada:</b> lo borrado no vuelve, guarde como guarde el host.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED7',
      title:
        'Deshacer que se quitó una fila devuelve el valor inicial a un campo vaciado de otra',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>, <code>applyRows</code>: las filas que pone el host se emparejan por posición, y <code>assignedValue</code> mira qué había en esa posición y no en esa fila.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Tres filas; se vacía un campo de la tercera y se quita la primera. Al deshacer, la tercera vuelve a su posición como si fuera nueva y su campo vaciado muestra el valor inicial.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: go on as they were below one the host puts back</code></p>',
        },
        {
          label: 'Evidencia',
          html: "<p>La prueba falla en main, en la #236 y en la cima: <b>ya estaba en main y sigue en la cima</b>. En main falla un paso antes, porque el campo vuelve a su valor inicial en cuanto se vacía. Comprobada en Chromium, Firefox y WebKit.</p><p>En la cima solo pasa si el host guarda el vacío como <code>null</code> o sin la clave; con <code>''</code> ya sale bien.</p><p>Contradice <code>fields/list.md</code>: «A field somebody emptied stays empty in a row that was there before».</p>",
        },
        {
          label: 'Propuesta',
          html: '<p>Emparejar las filas que vuelven por lo que tienen antes que por la posición, o recordar los vacíos de cada fila al quitar una.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>3a6fba90</code>. La lista recuerda las filas que tuvo, hasta 64 cambios atrás. Si el host entrega unas que ya tuvo, son esas mismas, con su foco, sus errores y lo que se vació en ellas; si no, van por posición, como antes. <b>Antes:</b> el campo vaciado volvía a M y las filas se dibujaban de nuevo. <b>Después:</b> sigue vacío y cada fila es la misma, también al deshacer dos veces seguidas y con listas dentro de las filas. Corrige también U-ED2.</p><p>Con un host que además deshace, de 108 recorridos al azar salían mal 104 en <code>main</code> y 35 en #236 como estaba. Ahora, ninguno.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED7).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> la fila que vuelve empuja a las demás a otra posición y pierden sus vacíos.</li><li><b>Después:</b> cada fila conserva los suyos.</li><li><b>Mejora esperada:</b> deshacer deja la lista como estaba.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED8',
      title:
        'Una regla de fuera de la lista apunta a la fila equivocada después de quitar una',
      sev: 'mejora',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto: falta la mitad',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-input-core.ts</code>: el destino de una regla se busca por el nombre con que el formulario guarda la fila (su identificador), y la regla y el host la nombran por su posición. Solo coinciden mientras no se quite ninguna.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Se quita el primer grupo. Una regla de fuera que escribe en <code>groups.0.checks</code> no escribe nada ni avisa. Y si una regla oculta la lista, al host se le avisa que se vaciaron <code>items.1</code> y <code>items.2</code> en vez de <code>items.0</code> y <code>items.1</code>: la primera se queda en el host.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-rows-by-position.spec.ts :: is the one a rule outside writes</code><br><code>tests/e2e/list-rows-by-position.spec.ts :: is told to the host when a rule hides the list</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Al mostrar la lista otra vez, la fila que quedó en el host vuelve a la pantalla en main y en la #236; en la cima lo vi solo con un host que guarda todo plano.</p><p>Contradice <code>events/change.md</code>, que dice que <code>"groups.0.checks"</code> llega al primero.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><b>La segunda mitad</b>, en <code>claude/host-value-first-render</code>, con BUG-DV10: al ocultar la lista, los nombres que se avisan son las posiciones que ve el host. Sigue abierta la primera: una regla de fuera que escribe en <code>groups.0.checks</code> después de quitar un grupo.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Traducir el destino de una regla de fuera de posición a identificador, y al revés al avisar, como ya hacen los campos de la lista.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED8).</p><ul><li><b>Crear primero:</b> las dos pruebas ya están escritas y marcadas como falla esperada.</li><li><b>Antes:</b> la posición se usa como identificador.</li><li><b>Después:</b> se traduce en los dos sentidos.</li><li><b>Mejora esperada:</b> una regla sigue llegando a la primera fila, sea cual sea.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED9',
      title: 'El host no puede vaciar una lista de una sola fila',
      sev: 'mejora',
      sevNote: 'Con el mínimo de una fila, que es el de fábrica',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>, <code>followHost</code>: cero filas del host se cuentan como una por el mínimo. Como el número no cambia, la lista no hace nada, y sus campos entienden que el host no habla de esa fila.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La lista muestra una fila con «One». El host la vacía y «One» sigue ahí. Lo mismo al abrir un registro sin filas después de uno que tenía una: se ven los datos del anterior.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: take the last one away when there are none</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Igual con <code>[]</code>, <code>null</code>, <code>undefined</code> y <code>[{}]</code>, y también con <code>withDeclaredFields</code>. Desde dos filas sí se vacía.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Cuando el host entrega menos filas que el mínimo, vaciar las que quedan en pantalla sin que él las tenga.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED9).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> la fila que sobra conserva lo del registro anterior.</li><li><b>Después:</b> queda en blanco, o en su valor inicial.</li><li><b>Mejora esperada:</b> no se ven datos de otro registro.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED10',
      title:
        'Un campo oculto y mostrado otra vez antes de que el host conteste recupera lo que tenía',
      sev: 'mejora',
      sevNote:
        'Solo con un host que contesta más tarde de lo que tarda la persona en volver a mostrarlo',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts</code>, <code>onEntryChange</code>: un campo que aparece empieza por lo que tiene el host en ese momento y olvida sus avisos, aunque el de que se vació siga sin contestar.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una casilla oculta un campo con «XL». La persona la marca y la desmarca antes de que el host conteste: «XL» vuelve. Cuando el host termina de contestar ya no tiene ese dato, pero el formulario lo sigue mostrando y lo envía.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts :: by a hide stays out when the host answers after the field is shown again</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Con un host plano el dato viejo se ve solo hasta que contesta. Si el host nunca contesta, vuelve siempre, en las tres versiones.</p><p>Contradice <code>events/change.md</code>: «Showing the field again gives an empty field, never the old data». <code>setup.md</code> dice que el host puede contestar tarde.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Al aparecer, si el último aviso de ese campo fue que se vació y el host no lo ha contestado, empezar vacío.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. Un campo que aparece empieza por lo último que se le dijo al host, si él todavía no lo ha contestado. <b>Antes:</b> «XL» volvía y se enviaba. <b>Después:</b> el campo aparece vacío, conteste el host cuando conteste. Con uno que nunca contesta también, y eso cambia lo que hacía <code>main</code>: es lo que ya prometía <code>events/change.md</code>, «Showing the field again gives an empty field, never the old data». Prueba de ese caso: <code>tests/e2e/emptied-field-returns.spec.ts :: by a hide stays out when the host hands nothing back</code>. Una lista empezaba otra vez por las filas del host; con BUG-DV10 vuelve también con sus filas mínimas.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED10).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> el campo lee un dato que ya avisó como borrado.</li><li><b>Después:</b> espera la respuesta en blanco.</li><li><b>Mejora esperada:</b> lo que una regla quita no vuelve.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED11',
      title:
        'Un selector que avisa «nada» con null vuelve a su valor inicial al vaciarlo',
      sev: 'mejora',
      sevNote:
        'Le pasa al selector de zona horaria de la demo y a cualquier control propio que avise null',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: "<p><code>packages/luna-core/src/util/is-type.ts</code>, <code>isEmptied</code>: vaciado es <code>''</code> o una lista vacía, no <code>null</code>. <code>getCurrentValue</code> lo convierte en «sin valor», y <code>getInputValue</code> y <code>standsOverDefault</code> ponen el valor inicial.</p>",
        },
        {
          label: 'Qué pasa',
          html: '<p>La zona horaria abre en Bogotá, la persona la borra y al salir vuelve Bogotá, que es lo que se envía. El mismo selector sin valor inicial se queda vacío.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts :: stays out of a picker that reports nothing as null on /</code> y <code>:: stays out of a picker that reports nothing as null on /reactive</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Igual en un formulario que guarda sus propios valores y en uno controlado, y aunque antes se haya elegido otra zona.</p><p>Contradice <code>fields/input.md</code>, que escribe la #236: una vez vaciado, el campo se queda vacío, y la única excepción que nombra es <code>select/active</code>.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Tratar el <code>null</code> que avisa un control como el campo vaciado, distinto del <code>null</code> con el que abre el host. Si no se quiere admitir, decirlo en <code>fields/custom-inputs.md</code>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>8c0ba337</code>. Cuando el control avisa <code>null</code>, el campo guarda el mismo vacío que deja cualquier otro. Al host se le sigue diciendo lo que dijo el control. <b>Antes:</b> volvía Bogotá y se enviaba, y uno obligatorio nunca se daba por vacío. <b>Después:</b> se envía vacío, y el obligatorio se marca. Si el valor lo puso el host, la primera vez que se vacía no se oía: es BUG-ED12, corregido después.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED11).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> <code>null</code> se lee como «nadie ha contestado».</li><li><b>Después:</b> se lee como «la persona lo vació».</li><li><b>Mejora esperada:</b> vaciar funciona igual en todos los controles.</li></ul>',
        },
      ],
    },
    {
      code: 'SEC-ED1',
      title:
        'Un campo de fila llamado constructor, toString o similar avisa una función y hace perder una fila',
      sev: 'mejora',
      sevNote:
        'Que se avise la función ya estaba en main; que se pierda una fila es nuevo de la #236',
      cat: 'seguridad',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/compose-list-value.ts</code>, <code>positionalEntries</code>: lee <code>after[name]</code> de un objeto corriente, que hereda <code>constructor</code>, <code>toString</code>, <code>valueOf</code> y <code>hasOwnProperty</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Se quita una fila de una lista con un campo así llamado. Donde ya no hay fila, la lista avisa la función heredada en vez de «nada». El host la guarda, vuelve a tener una fila más, y pasa lo de BUG-ED1: con A, B, C queda C, C.</p>',
        },
        {
          label: 'Riesgo',
          html: '<p>Bajo: hace falta que la definición use uno de esos nombres, y quien la escribe suele ser de confianza. No vi que se altere el prototipo de los objetos. El daño es al dato: el host recibe una función donde espera un texto, y se pierde una fila.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/unit/compose-list-value.spec.ts :: should report nothing for %s in a row that is gone</code><br><code>tests/e2e/list-host-rows.spec.ts :: survive a removal whatever their fields are called</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La prueba de la fila perdida pasa en main y falla en la #236 y en la cima. La función avisada la vi también en main. Comprobada en Chromium, Firefox y WebKit.</p><p>Con <code>__proto__</code>, <code>length</code> y <code>0</code> no pasa nada raro, y con un host plano no se pierde ninguna fila.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Leer solo lo propio, con <code>hasOwn</code>, que ya existe en la librería, o armar esos objetos sin prototipo.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>2ca1490d</code>. De una fila se lee solo lo que tiene ella, al avisar una que ya no está y al completar una que llega sin ese campo. <b>Antes:</b> el host recibía una función. <b>Después:</b> nada, como con cualquier otro nombre. La fila perdida se corrige con BUG-ED1.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1</b> (SEC-ED1).</p><ul><li><b>Crear primero:</b> la de unidad y la de navegador ya están escritas y marcadas como falla esperada.</li><li><b>Antes:</b> se lee lo heredado como si fuera un dato.</li><li><b>Después:</b> solo cuenta lo que la fila tiene.</li><li><b>Mejora esperada:</b> el nombre de un campo no puede cambiar lo que se guarda.</li></ul>',
        },
      ],
    },
    {
      code: 'U-ED1',
      title:
        'Al quitar una fila con el teclado el foco se pierde y nada lo anuncia',
      sev: 'optim',
      cat: 'a11y',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/field/field-list.tsx</code> y su fila, <code>field-list-preview-item.tsx</code>: el botón que quita la fila se va con ella y nadie mueve el foco.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Quien usa el teclado o un lector de pantalla quita una fila y el foco cae en la página: el siguiente Tab empieza desde arriba. Tampoco se anuncia que la fila se fue, ni que volvió. Lo mismo pasa con el botón de agregar cuando llega al máximo, porque se desactiva con el foco puesto.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-row-removed.spec.ts :: leaves the focus inside the list</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>Visto al quitar una fila del medio y la última. La prueba cubre la del medio. No hay ninguna zona de avisos para lectores de pantalla en el formulario. No lo comprobé con un lector de pantalla de verdad.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Llevar el foco al botón de quitar de la fila que ocupa su lugar, o al de agregar si no queda ninguna, y anunciar cuántas filas hay. Dejar el botón de agregar enfocable al llegar al máximo.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5</b> (U-ED1).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> el foco cae en la página.</li><li><b>Después:</b> se queda en la lista.</li><li><b>Mejora esperada:</b> se pueden quitar varias filas seguidas sin volver a buscarlas.</li></ul>',
        },
      ],
    },
    {
      code: 'U-ED2',
      title:
        'Al deshacer que se quitó una fila, su error queda en otra que está bien',
      sev: 'optim',
      cat: 'a11y',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p>Los errores se guardan por el identificador de la fila y, al volver, las filas se emparejan por posición: <code>applyRows</code>, en <code>packages/luna-react/src/client/hook/use-field-list.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La segunda fila tiene un correo mal escrito y el envío lo marca. Se quita la primera y se deshace. Ahora la primera, que está bien, aparece como inválida, con su mensaje, y la segunda sin marca. Un lector de pantalla anuncia mal el campo correcto.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-row-removed.spec.ts :: leaves its error on the row below when it is put back</code></p>',
        },
        {
          label: 'Evidencia',
          html: '<p>La misma prueba falla en main, en la #236 y en la cima, #239: <b>ya estaba en main y sigue en la cima</b>. Comprobada en Chromium, Firefox y WebKit.</p><p>En general, un error se queda en cualquier campo cuando el host le pone un valor válido, en las tres versiones, y la documentación no lo dice.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Cuando el host pone filas, quitar los errores de los campos cuyo valor cambió, o moverlos con su fila si se corrige BUG-ED7.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>3a6fba90</code>, con BUG-ED7: la fila sigue siendo la misma cuando otra vuelve encima, y su error va con ella. <b>Antes:</b> se marcaba la primera, que estaba bien. <b>Después:</b> la segunda, la del correo mal escrito.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5</b> (U-ED2).</p><ul><li><b>Crear primero:</b> la prueba ya está escrita y marcada como falla esperada.</li><li><b>Antes:</b> el error se queda en la posición.</li><li><b>Después:</b> se va con el valor que lo causó.</li><li><b>Mejora esperada:</b> el campo marcado es siempre el que está mal.</li></ul>',
        },
      ],
    },
    {
      code: 'R-ED1',
      title:
        'Cada campo que aparece recorre los avisos pendientes de todo el formulario: abrir 600 campos cuesta 5 ms más',
      sev: 'optim',
      sevNote: 'medido: 2 ms con 200 campos, 5 ms con 600',
      cat: 'rendimiento',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/late-echo.ts</code>, <code>forgetReports</code> y <code>takeEcho</code>. Los llama <code>packages/luna-react/src/client/hook/use-value.ts</code> la primera vez que un campo mira a su host.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La #236 guarda en una sola tabla del formulario lo que cada campo avisó. Un campo que aparece suelta lo suyo, y para eso recorre la tabla entera, que además guarda un hueco vacío por cada campo que ya miró. El costo crece con el cuadrado de los campos.</p><p>Los huecos no se sueltan mientras viva el formulario: 30 definiciones seguidas de 20 campos dejan 620 nombres.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Tiempo ocupado de la página, producción sin sondas, Chromium, mediana de 5 muestras por lado, por turnos y con otras pruebas corriendo en el equipo (carga 11 a 13).</p><div class="table-wrap"><table><thead><tr><th>Acción</th><th><code>main</code></th><th>#236</th><th>#236 con el cambio propuesto</th></tr></thead><tbody><tr><td>Abrir 200 campos</td><td>34,7 ms</td><td>36,8 ms</td><td>31,1 ms</td></tr><tr><td>Abrir 600 campos</td><td>87,9 ms</td><td>93,1 ms</td><td>86,6 ms</td></tr><tr><td>Abrir una lista de 300 filas</td><td>162,6 ms</td><td>174,0 ms</td><td>158,4 ms</td></tr><tr><td>Volver a mostrar una lista de 300 filas</td><td>95,4 ms</td><td>104,1 ms</td><td>95,8 ms</td></tr></tbody></table></div><p>Solo la primera mirada, medida aparte: 0,6 ms con 200 campos, 4,8 ms con 600 y 63 ms con 2000.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que un campo borre solo su nombre (<code>unechoed.delete(name)</code>) y que <code>takeEcho</code> no guarde una lista vacía. Lo primero está probado en una copia aparte, con las cifras de la tabla.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. Un campo ya no recorre lo que avisaron los demás: lee su propio nombre, y lo que el host contesta sale de la tabla.</p><div class="table-wrap"><table><thead><tr><th>Acción</th><th><code>main</code></th><th>#236 como estaba</th><th>#236 ahora</th></tr></thead><tbody><tr><td>Abrir 200 campos</td><td>36,1 ms</td><td>38,3 ms</td><td>36,3 ms</td></tr><tr><td>Abrir 600 campos</td><td>85,8 ms</td><td>92,0 ms</td><td>85,2 ms</td></tr><tr><td>Abrir una lista de 300 filas</td><td>142,7 ms</td><td>152,7 ms</td><td>144,8 ms</td></tr><tr><td>Volver a mostrar una lista de 300 filas</td><td>85,6 ms</td><td>99,7 ms</td><td>90,4 ms</td></tr><tr><td>Escribir una letra en una fila de 300</td><td>8,3 ms</td><td>8,2 ms</td><td>8,0 ms</td></tr><tr><td>Agregar una fila a 300</td><td>30,0 ms</td><td>35,9 ms</td><td>37,1 ms</td></tr><tr><td>Quitar la primera de 300</td><td>193,6 ms</td><td>103,7 ms</td><td>88,6 ms</td></tr><tr><td>El host contesta tarde esa quitada</td><td>85,3 ms</td><td>38,6 ms</td><td>15,0 ms</td></tr></tbody></table></div><p>Medianas de once veces, con las tres versiones por turnos, en compilaciones de producción. Abrir vuelve a costar lo mismo que en <code>main</code>. Agregar una fila a una lista de 300 cuesta 7 ms más que en <code>main</code>: la lista anota lo que le dice al host de cada campo de sus filas, y de ahí sale que no se pierda lo que se escribe en la fila nueva.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 4</b> (R-ED1).</p><ul><li><b>Crear primero:</b> una prueba de unidad de <code>late-echo</code>: soltar un campo no toca los demás, y una respuesta al día no deja nada guardado.</li><li><b>Antes:</b> cada campo recorre todos los nombres.</li><li><b>Después:</b> cada campo borra el suyo.</li><li><b>Mejora esperada:</b> abrir cuesta lo mismo que en <code>main</code>.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED12',
      title:
        'La primera vez que se vacía un selector que avisa «nada» con null no se oye si su valor lo puso el host',
      sev: 'mejora',
      sevNote:
        'Le pasa al selector de zona horaria de la demo y a cualquier control propio que avise null',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en claude/open-as-saved',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/component/input-selectable.tsx</code>, <code>shouldSkipChange</code>: después de que el host escribe en el campo, el primer cambio sin valor se toma por el eco que algunos controles hacen de lo que se les acaba de poner.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>La zona horaria abre con la que guardó el host, Bogotá. La persona la borra y sale. El formulario no avisa nada y envía Bogotá.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/emptied-field-returns.spec.ts</code>: <code>stays out of a picker that opened on a value of the host when the form opens again</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Apareció al corregir BUG-ED11. Con 0.1.9, al vaciarlo no se avisa nada y se envía Bogotá; con la corrección se avisa y se envía vacío. luna-flow no registra ningún selector que avise <code>null</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<p>Volver a esperar el eco hasta el siguiente cambio: fallan 4 casos de ese archivo.</p>',
        },
        {
          label: 'Corrección',
          html: '<p>El eco se espera solo mientras el control recibe el valor (<code>isTakingValue</code>). Vino con <code>3ac72ae8</code>, que lo hizo para los controles de un tipo propio, y quedó sin anotar aquí. <code>fields/custom-inputs.md</code> dice ahora que <code>null</code> vacía un selector.</p>',
        },
      ],
    },

    {
      code: 'BUG-ED14',
      title:
        'La lista no muestra una fila que agrega el host si él sigue teniendo el mismo número',
      sev: 'mejora',
      cat: 'errores',
      st: 'probado',
      stLabel: 'Abierto',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/lib/late-echo.ts</code>, <code>isEchoOf</code>: de una lista solo se compara cuántas filas entrega el host, no cuáles.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Hay tres filas A, B, C y se quita A. Si el host contesta con B, C y una suya, D, son tres, como antes de quitarla: la lista lo toma por un host que va tarde y D no aparece.</p>',
        },
        {
          label: 'Prueba',
          html: '<p>Sin prueba en el repositorio. Pasos en <code>/reactive</code> con <code>host.holdEcho</code>: quitar la primera de A, B, C y escribir <code>[B, C, D]</code> con <code>__lunaWrite</code>.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Sale igual con la librería de <code>main</code>: <b>ya estaba en <code>main</code></b>.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Cuando el número coincide, mirar también lo que tienen los campos de las filas: si alguno no es nada de lo avisado, las filas son del host.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 2</b> (BUG-ED14).</p><ul><li><b>Crear primero:</b> la prueba de los pasos de arriba.</li><li><b>Antes:</b> se cuentan las filas.</li><li><b>Después:</b> se mira también lo que tienen.</li><li><b>Mejora esperada:</b> lo que el host pone siempre se ve.</li></ul>',
        },
      ],
    },
    {
      code: 'BUG-ED15',
      title:
        'La última fila vuelve en blanco si el host guarda cada aviso con su nombre y escribe solo la lista',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>, <code>applyRows</code>, con el host que muestra <code>docs/events/change.md</code>: <code>{ ...values, [change.name]: change.value }</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Ese host tiene cada campo en dos sitios: dentro de la lista y en <code>items.2.label</code>. Se quita una fila y él la devuelve escribiendo solo la lista. La última fila sale en blanco, porque el campo lee el nombre suelto, y al siguiente cambio el formulario avisa ese vacío.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-host-rows.spec.ts :: come on screen as written over what was typed under their names</code>. Falla con la librería de <code>main</code> y con #236 como estaba.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Apareció al comparar con <code>main</code> acciones al azar: <b>ya estaba en <code>main</code></b>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>. Cuando las filas las pone el host, lo que traen es lo que él dice de sus campos, y se anota de los que tengan otra cosa en su nombre suelto. Con las mismas filas que antes, un campo ya avisado sigue su propio nombre: está escrito en <code>fields/list.md</code>.</p>',
        },
      ],
    },
    {
      code: 'BUG-ED16',
      title:
        'Una lista dentro de una fila vuelve con lo que una regla había quitado',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>, <code>seedInitialValues</code>: al volver a la pantalla se llenaba con el valor con que nació su fila.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una fila tiene una lista de etiquetas con una, «x». Una casilla oculta la lista y la vuelve a mostrar. Sale otra vez «x», aunque el host ya la dio por vacía, y se envía.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-visibility.spec.ts :: comes back blank inside a row when the host took what it was told</code>. Falla con la librería de <code>main</code> y con #236 como estaba.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Apareció al comparar con <code>main</code> acciones al azar: <b>ya estaba en <code>main</code></b>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>. La lista que vuelve se llena con lo que el host tiene en ese momento. Si él todavía no había contestado, o si nunca lo hacía, salía con las filas que él tenía; con BUG-DV10 vuelve con sus filas mínimas en todos.</p>',
        },
      ],
    },
    {
      code: 'BUG-ED17',
      title:
        'Una fila pierde el id que le dio el host si una regla oculta la lista que la tiene',
      sev: 'mejora',
      cat: 'errores',
      st: 'corregido',
      stLabel: 'Corregido en #236',
      audit: 'audit-pr236',
      sections: [
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-field-list.ts</code>, al salir de la pantalla: la lista deja anotado lo que tienen sus filas, y de un campo que no se ve solo sabía lo que traía al abrir.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Una lista de etiquetas con <code>keepValue</code> está dentro de una fila. Se guarda, y el host le da a la etiqueta su <code>id</code>, que es un campo oculto. Una casilla oculta la lista y se agrega otra fila: el formulario avisa la etiqueta sin <code>id</code>, y el host la vuelve a guardar sin él.</p>',
        },
        {
          label: 'Prueba',
          html: '<p><code>tests/e2e/list-visibility.spec.ts :: is reported with the id the host gave its row while it is put away</code>. Falla con la librería de <code>main</code> y con #236 como estaba.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Apareció al escribir la prueba de una condición que nadie comprobaba: <b>ya estaba en <code>main</code></b>.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>. Lo que el formulario no tiene se lee de lo que tiene el host, también al salir de la pantalla.</p>',
        },
      ],
    },
    {
      code: 'HUE-EP1',
      title:
        'Con un host que guarda los vacíos como null, ninguna prueba nota que el valor inicial no vuelva al reiniciar, ni que vuelva cuando nadie lo pidió',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      audit: 'test-audit-pr236',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts:39</code> y <code>:40</code>, en <code>standsOverDefault</code>. Las pruebas más cercanas: <code>tests/e2e/late-echo.spec.ts :: puts a defaultValue back on a reset after the host stored the clear as an empty text</code> y <code>tests/e2e/late-echo.spec.ts :: leaves a field with a default empty when the host stores the clear as null</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>La primera reinicia un host que guarda el vacío como <code>''</code>. La segunda usa uno que lo guarda como <code>null</code> y no lo reinicia. Nadie junta las dos cosas, y nadie prueba un host que recibe <code>''</code> y después lo cambia por <code>null</code>, como el que pone en pantalla lo que le devolvió su servidor al guardar.</p><p><code>docs/fields/input.md</code> promete las dos: el valor inicial vuelve cuando el host retira «a blank it was holding as <code>''</code> or <code>null</code>», y un vacío devuelto como <code>null</code> no lo pide.</p>",
        },
        {
          label: 'Evidencia',
          html: "<p>Con la primera mutación, alguien vacía el campo, el host reinicia y el campo se queda en blanco: se esperaba <code>x</code> y sale vacío. Con la segunda, el campo que alguien vació vuelve a mostrar <code>x</code> cuando el host cambia su <code>''</code> por <code>null</code>.</p>",
        },
        {
          label: 'Mutaciones',
          html: '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes → después</th><th>Unitarias (1486) y los 9 archivos (153, Chromium)</th><th>Los 9 archivos en Firefox y WebKit (306)</th><th>Prueba propuesta</th></tr></thead><tbody><tr><td>Un null que el host retira no trae el valor inicial<br><code>use-value.ts:39</code></td><td><code>const hadBlank = seen?.handed === null || isEmptied(seen?.handed)</code> → <code>const hadBlank = isEmptied(seen?.handed)</code></td><td>ninguna falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr><tr><td>Cualquier respuesta después de un vacío trae el valor inicial<br><code>use-value.ts:40</code></td><td><code>const isTakenBack = hadBlank &amp;&amp; look.handed === undefined</code> → <code>const isTakenBack = hadBlank</code></td><td>ninguna falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr></tbody></table></div><p class="muted">Cada mutación sola sobre <code>fc5f250</code>, paquetes reconstruidos, servidor reiniciado, <code>--retries=0</code>. Chromium sobre <code>next dev</code>; Firefox y WebKit sobre <code>next start</code>, con las mutaciones vivas aplicadas juntas. Con las mutaciones de los cuatro hallazgos de huecos aplicadas juntas, la suite completa de Chromium también pasa: 948 resultados, 0 fallos.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Dos casos. Con la copia de producción, medio segundo cada uno en Firefox y WebKit, salvo el segundo en Firefox, que tarda 1,2 s.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Dos casos en <code>tests/e2e/late-echo.spec.ts</code>, junto a los que ya hay.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>2251912b</code>. <code>tests/e2e/late-echo.spec.ts :: puts a defaultValue back on a reset after the host stored the clear as null</code> y <code>:: leaves a field with a default empty when the host stores the clear another way</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1, huecos.</b> HUE-EP1.</p><p><b>Crear primero:</b> los dos casos. <b>Antes:</b> las dos mutaciones pasan en verde. <b>Después:</b> cada una hace fallar el suyo. <b>Protección esperada:</b> los dos sentidos de la regla del valor inicial en los hosts que guardan <code>null</code>, que son los que pasan por una base de datos.</p>',
        },
      ],
      stLabel: 'Corregido en #236',
    },
    {
      code: 'HUE-EP2',
      title:
        'Un campo que guarda su valor mientras está oculto puede volver con un valor que no es el suyo sin que falle ninguna prueba',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      audit: 'test-audit-pr236',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts:71</code> y <code>:152</code>. Las pruebas más cercanas: los tres casos <code>tests/e2e/default-value.spec.ts :: should not replace … when a kept field is shown again</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Esos tres casos ocultan un campo con <code>advanced.keepValue</code> y lo vuelven a mostrar sin que nada más cambie, y ninguno deja en él justo el valor inicial. Quedan fuera dos cosas que una persona ve:</p><p><b>En una lista:</b> el campo está oculto y, mientras, una regla le da a la lista otras filas que no traen ese dato. <code>docs/events/change.md</code> dice que la fila queda vacía en vez de guardar lo de la fila anterior. Con la primera mutación vuelve lo de la fila anterior.</p><p><b>Escribir justo el valor inicial:</b> sobre un campo que el host llenó, alguien escribe un texto igual al valor inicial. Con la segunda mutación, al ocultarlo y mostrarlo vuelve el del host y se envía ese.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Primera: la nota <code>Sleeps</code> de la fila que ya no está aparece en la que dio la regla; se esperaba vacía. Segunda: se escribió <code>Bob</code>, el host tenía <code>Ana</code>, y se envió <code>Ana</code>.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes → después</th><th>Unitarias (1486) y los 9 archivos (153, Chromium)</th><th>Los 9 archivos en Firefox y WebKit (306)</th><th>Prueba propuesta</th></tr></thead><tbody><tr><td>Un campo que guarda su valor también recupera el que tenía al irse<br><code>use-value.ts:71</code></td><td><code>leftRef.current = losesValue</code> → <code>leftRef.current = { name, value: store.get(entryAtom) }</code></td><td>ninguna falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr><tr><td>Un texto igual al valor inicial cuenta como sin tocar aunque el host tenga otro<br><code>use-value.ts:152</code></td><td><code>deepEqual(held, seen?.defaultValue) &amp;&amp; !isValidValue(handed)</code> → <code>deepEqual(held, seen?.defaultValue)</code></td><td>ninguna falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr></tbody></table></div><p class="muted">Cada mutación sola sobre <code>fc5f250</code>, paquetes reconstruidos, servidor reiniciado, <code>--retries=0</code>. Chromium sobre <code>next dev</code>; Firefox y WebKit sobre <code>next start</code>, con las mutaciones vivas aplicadas juntas. Con las mutaciones de los cuatro hallazgos de huecos aplicadas juntas, la suite completa de Chromium también pasa: 948 resultados, 0 fallos.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Dos casos, entre 1,8 y 2,7 s cada uno en Firefox y WebKit. Los dos envían el formulario: más de un segundo de cada uno es la espera de LEN-EP1.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Dos casos en <code>tests/e2e/default-value.spec.ts</code>.</p>',
        },
        {
          label: 'Corrección',
          html: "<p><code>2251912b</code>. <code>tests/e2e/default-value.spec.ts :: should not replace the default typed over the host's value when a kept field is shown again</code>, ahora con un host que no escucha los cambios, y <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: leave blank a field put away in the row that was there</code>.</p>",
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1, huecos.</b> HUE-EP2.</p><p><b>Crear primero:</b> los dos casos. <b>Antes:</b> las dos mutaciones pasan en verde. <b>Después:</b> cada una hace fallar el suyo. <b>Protección esperada:</b> que lo enviado sea lo que la persona dejó, y no lo de otra fila ni lo del host.</p>',
        },
      ],
      stLabel: 'Corregido en #236',
    },
    {
      code: 'HUE-EP3',
      title:
        'Ninguna prueba nota que un host que empieza a nombrar un campo sin valor deje de vaciarlo',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      audit: 'test-audit-pr236',
      sections: [
        { label: 'Área', html: '<p>Huecos.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts:144</code>, donde el campo decide si el host dijo algo nuevo.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Un host que no nombra un campo no dice nada de él; uno que lo nombra sin valor dice que está vacío. Es lo que <code>docs/setup.md</code> promete de <code>withDeclaredFields</code>: «only the second empties the input». Las pruebas que hay parten de un host que ya tenía un valor en ese campo y lo quita. Ninguna parte de un host que todavía no lo nombraba, que es el caso de un botón «Limpiar» en una página que no guarda cada letra.</p>',
        },
        {
          label: 'Evidencia',
          html: '<p>Alguien escribe <code>ab</code> en un campo que el host no nombra y el host pasa a nombrarlo sin valor. Con la mutación el campo sigue mostrando <code>ab</code>; se esperaba vacío.</p>',
        },
        {
          label: 'Mutaciones',
          html: '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes → después</th><th>Unitarias (1486) y los 9 archivos (153, Chromium)</th><th>Los 9 archivos en Firefox y WebKit (306)</th><th>Prueba propuesta</th></tr></thead><tbody><tr><td>Nombrar un campo sin valor y no nombrarlo se leen igual<br><code>use-value.ts:144</code></td><td><code>const isSame = seen?.found === found &amp;&amp; Object.is(seen.handed, handed)</code> → <code>const isSame = Object.is(seen?.handed, handed)</code></td><td>ninguna falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr></tbody></table></div><p class="muted">Cada mutación sola sobre <code>fc5f250</code>, paquetes reconstruidos, servidor reiniciado, <code>--retries=0</code>. Chromium sobre <code>next dev</code>; Firefox y WebKit sobre <code>next start</code>, con las mutaciones vivas aplicadas juntas. Con las mutaciones de los cuatro hallazgos de huecos aplicadas juntas, la suite completa de Chromium también pasa: 948 resultados, 0 fallos.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Un caso, menos de medio segundo por navegador.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Un caso en <code>tests/e2e/empty-value.spec.ts</code>, junto a <code>should empty a field the value names and holds nothing in</code>, que vacía un campo del que el host ya tenía el valor.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>2251912b</code>. <code>tests/e2e/empty-value.spec.ts :: should empty a field once the value names it with nothing in it</code>.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1, huecos.</b> HUE-EP3.</p><p><b>Crear primero:</b> el caso. <b>Antes:</b> la mutación pasa en verde. <b>Después:</b> lo hace fallar. <b>Protección esperada:</b> la promesa de <code>withDeclaredFields</code> en un host que se completa después.</p>',
        },
      ],
      stLabel: 'Corregido en #236',
    },
    {
      code: 'VAC-EP1',
      title:
        'La prueba de que una clave que la regla no trae toma el valor inicial pasa aunque la fila se quede sin él: lee la pantalla, que lo muestra igual',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      audit: 'test-audit-pr236',
      sections: [
        { label: 'Área', html: '<p>No prueban nada, y un hueco.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: take their default for a key the rule leaves out</code>. El código: <code>assignedValue</code> en <code>packages/luna-react/src/client/hook/use-field-list.ts</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Un control sin valor muestra el inicial mientras tanto (<code>getInputValue</code>). Por eso <code>toHaveValue('auto')</code> se cumple tanto si la fila tiene el valor como si no tiene nada. En la fila que ya estaba antes de la regla la diferencia importa: si el valor no llega, las reglas de ese campo no corren y lo que depende de él no aparece, aunque la pantalla diga <code>auto</code>. El caso gemelo, <code>… the rule gives empty</code>, sí prueba lo que dice.</p><p>También pasa con la librería de <code>main</code>. De los 80 casos nuevos es el único al que ni esa librería ni una mutación sola hicieron fallar por lo que promete: hacen falta dos a la vez, L30 y que además el control deje de mostrar el valor inicial.</p>",
        },
        {
          label: 'Evidencia',
          html: '<p>Una fila con <code>old</code>, una regla que la reemplaza por una sin esa clave, y un segundo campo que se muestra cuando el primero vale <code>auto</code>. Con la mutación el segundo campo no aparece.</p>',
        },
        {
          label: 'Mutaciones',
          html: `<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes → después</th><th>… leaves out</th><th>… gives empty</th><th>El resto de los 9 archivos y las unitarias</th><th>Prueba propuesta</th></tr></thead><tbody><tr><td>Solo la clave vacía toma el valor inicial<br><code>use-field-list.ts:87</code></td><td><code>return isValidValue(leaf.defaultValue) ? leaf.defaultValue : given</code> → <code>return isValidValue(leaf.defaultValue) &amp;&amp; given === '' ? leaf.defaultValue : given</code></td><td>pasa</td><td>pasa</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr><tr><td>Ninguna de las dos lo toma<br><code>use-field-list.ts:87</code></td><td><code>return isValidValue(leaf.defaultValue) ? leaf.defaultValue : given</code> → <code>return given</code></td><td>pasa</td><td>falla</td><td>ninguna falla</td><td>falla con ella y pasa sin ella</td></tr><tr><td>L30, y además un control sin valor deja de mostrar el inicial (<code>input.ts:338</code>)<br><code>use-field-list.ts:87</code></td><td><code>return isValidValue(leaf.defaultValue) ? leaf.defaultValue : given</code> → <code>return isValidValue(leaf.defaultValue) &amp;&amp; given === '' ? leaf.defaultValue : given</code></td><td>falla</td><td>pasa</td><td>falla <code>… where a person had emptied it</code></td><td>no se corrió</td></tr><tr><td>Un campo recién puesto en pantalla no toma su valor inicial (Firefox y WebKit, producción)<br><code>use-value.ts:174</code></td><td><code>if (isUntouched || !standsOverDefault(held, look, seen)) {</code> → <code>if (seen &amp;&amp; (isUntouched || !standsOverDefault(held, look, seen))) {</code></td><td>pasa</td><td>pasa</td><td>falla <code>default-value :: should trigger event.change from defaultValue and show conditional field</code></td><td>no se corrió</td></tr></tbody></table></div><p class="muted">Cada mutación sola sobre <code>fc5f250</code>, paquetes reconstruidos, servidor reiniciado, <code>--retries=0</code>. Chromium sobre <code>next dev</code>; Firefox y WebKit sobre <code>next start</code>, con las mutaciones vivas aplicadas juntas. Con las mutaciones de los cuatro hallazgos de huecos aplicadas juntas, la suite completa de Chromium también pasa: 948 resultados, 0 fallos.</p>`,
        },
        {
          label: 'Costo',
          html: '<p>Entre 1,4 y 1,9 s por navegador en CI, que dan por probado algo que el caso no mira. El que se propone tarda alrededor de medio segundo: usa un radio en vez de abrir un select.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que el caso mire algo que lea el valor y no la pantalla: una regla del campo en la fila que ya estaba. Puede reemplazar al de hoy.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>2251912b</code>. El mismo caso mira ahora lo que muestran las reglas del campo, en la fila que ya estaba y en la nueva, y no solo la pantalla.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 1, pruebas que no prueban.</b> VAC-EP1.</p><p><b>Crear primero:</b> el caso nuevo. <b>Antes:</b> la primera mutación no la nota nadie. <b>Después:</b> lo hace fallar, y el de hoy se quita. <b>Protección esperada:</b> la mitad de la promesa que hoy nadie cuida, sin tiempo extra.</p>',
        },
      ],
      stLabel: 'Corregido en #236',
    },
    {
      code: 'DUP-EP1',
      title:
        'Dos de los cuatro casos de una fila recién agregada son el mismo, y el que dice «con null» nunca ve un null',
      sev: 'optim',
      cat: 'pruebas',
      st: 'probado',
      audit: 'test-audit-pr236',
      sections: [
        {
          label: 'Área',
          html: '<p>Repetidas, y no prueban lo que dice el nombre.</p>',
        },
        {
          label: 'Dónde',
          html: '<p><code>tests/e2e/late-echo.spec.ts :: keeps what was typed in a row just added when the host answers, rows with null for a blank</code> y <code>…, rows with no key for a blank</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>Se diferencian solo en <code>host.blank</code>, y el banco lo aplica a un aviso que viene vacío, no a los vacíos que hay dentro de las filas (<code>storedAs</code> en <code>apps/react-luna-editor/app/reactive/reactive-form-preview.tsx</code>). En estos casos la página avisa dos cosas, <code>items: [{ key: undefined }]</code> y <code>items.0.key: 'a'</code>, y ninguna está vacía: el host guarda lo mismo en los dos.</p>",
        },
        {
          label: 'Mutaciones',
          html: '<div class="table-wrap"><table><thead><tr><th>Mutación</th><th>Antes → después</th><th>… with null</th><th>… with no key</th><th>Quién la nota</th></tr></thead><tbody><tr><td>Un vacío avisado dentro de una fila no reconoce el null del host<br><code>late-echo.ts:71</code></td><td><code>if (isEmpty(reported) || isEmptied(reported)) {</code> → <code>if (isEmptied(reported)) {</code></td><td>pasa</td><td>pasa</td><td>solo una unitaria: <code>takes a blank for the one reported, however the host stores it</code></td></tr><tr><td>Lo avisado se da por contestado aunque la lista siga esperando<br><code>late-echo.ts:124</code></td><td><code>const hasStoppedWaiting = isWaiting?.() === false</code> → <code>const hasStoppedWaiting = true</code></td><td>falla</td><td>falla</td><td>9 e2e y 1 unitaria</td></tr><tr><td>Ninguna respuesta tardía se reconoce<br><code>late-echo.ts:156</code></td><td><code>return late</code> → <code>return false</code></td><td>falla</td><td>falla</td><td>24 e2e y 4 unitarias</td></tr><tr><td>Lo que un campo avisa nunca se anota<br><code>use-value.ts:213</code></td><td><code>noteReport(store, name, { value }, holdValue(field, readEntry().value))</code> → <code>undefined</code></td><td>falla</td><td>falla</td><td>22 e2e</td></tr></tbody></table></div><p>Se imprimió lo que la página avisa en cada caso: es idéntico en los dos, y el mismo que con <code>host.blank</code> sin poner.</p>',
        },
        {
          label: 'Costo',
          html: '<p>Un caso de más por navegador, 2,2 s por corrida de CI entre los tres. Lo que más pesa es el nombre: parece que un host con <code>null</code> dentro de las filas está probado en el navegador.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Que el banco guarde los vacíos de dentro de las filas como dice <code>host.blank</code>: unas diez líneas en <code>storedAs</code>. Probado en una copia: los 55 casos del archivo pasan, y con la mutación T02 falla justo <code>rows with null for a blank</code> (se esperaba <code>a</code>, sale <code>x</code>). Si no se toca el banco, quitar uno de los dos y nombrar el otro por lo que hace.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 4, repetidas.</b> DUP-EP1.</p><p><b>Crear primero:</b> el cambio del banco. <b>Antes:</b> los dos casos fallan siempre juntos. <b>Después:</b> T02 separa uno del otro. <b>Ahorro o protección esperada:</b> el mismo tiempo, y el <code>null</code> dentro de una fila probado también en el navegador.</p>',
        },
      ],
      stLabel: 'Abierto',
    },
    {
      code: 'LEN-EP1',
      title:
        'El banco espera un segundo a propósito en cada envío, y 20 de los 80 casos nuevos lo pagan: casi un tercio de lo que tardan',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'medido',
      audit: 'test-audit-pr236',
      sections: [
        { label: 'Área', html: '<p>Lentas.</p>' },
        {
          label: 'Dónde',
          html: '<p><code>apps/react-luna-editor/app/action.ts</code>: <code>setTimeout(resolve, 1000)</code> antes de contestar. Lo usan <code>/</code>, <code>/reactive</code> y <code>/server</code>. Viene del primer commit del repositorio, no de este PR.</p>',
        },
        {
          label: 'Qué pasa',
          html: '<p>Los casos que envían el formulario solo quieren leer lo que se envió. Playwright 1.64.1 mira si el mensaje ya está al momento y luego a los 20, 70, 170 y 270 ms; desde ahí, cada 500 ms (<code>retryWithProgressAndBackoff</code>). Una respuesta que llega al segundo se ve a los 1,27 s, y es lo que baja cada caso al quitar la espera: entre 1,2 y 1,4 s.</p>',
        },
        {
          label: 'Evidencia',
          html: '<div class="table-wrap"><table><thead><tr><th>Los 9 archivos en Chromium</th><th>Con la espera</th><th>Contestando enseguida</th></tr></thead><tbody><tr><td>Los 80 casos nuevos, suma</td><td>77,4 s</td><td>52,9 s</td></tr><tr><td>Los 153 casos, suma</td><td>140,8 s</td><td>111,6 s</td></tr><tr><td>Casos que fallan</td><td>0</td><td>0</td></tr></tbody></table></div><p class="muted">Suma de lo que tarda cada caso, <code>next dev</code>, 2 workers, carga entre 9 y 20. La primera columna es la mediana de 14 corridas, cada una con una mutación que en Chromium nadie nota; la segunda, una sola corrida sin mutaciones. 23 casos bajan más de 0,7 s y 20 de ellos son nuevos.</p>',
        },
        {
          label: 'Costo',
          html: '<p>En CI, con 1 worker, los casos nuevos suman 106,5 s en Chromium, 101,5 s en Firefox y 121,0 s en WebKit; al menos 20 s de cada uno son esta espera.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Quitar la espera del banco. Una sola prueba la necesita: <code>agent-tools :: should answer pending while a submission a person started is running</code>. Sin la espera falla 13 de 20 veces, así que antes tiene que retener ella la respuesta (<code>page.route</code> sobre el POST de <code>/reactive</code>) y soltarla cuando ya leyó <code>pending</code>. Escrita así, sin la espera pasa 20 de 20, y con ella 15 de 15 en los tres navegadores.</p><p>También falla por el otro lado, con la espera puesta: después del aviso de éxito el formulario todavía no ha vuelto a empezar, y la lectura contesta <code>pending</code>. En Firefox con el equipo frenado a propósito falla 28 de 30 veces con <code>main</code>, 28 con la primera parte y 29 con la segunda. Al escribirla de nuevo, que espere el resultado en vez de leerlo una sola vez.</p><p>Los siete archivos que miran envíos (<code>agent-tools</code>, <code>form-action</code>, <code>failed-submit</code>, <code>failed-submit-focus</code>, <code>readonly-submit</code>, <code>collapsed-submit</code> y <code>transient-submit</code>: 139 resultados en Chromium) pasan sin la espera, menos esa. Los otros archivos de la suite no se corrieron así.</p><p>Si la espera se queda, los seis casos <code>default-value :: should stay empty when a person empties it, …</code> pueden ir en un solo formulario y un solo envío: hoy suman entre 11,2 y 12,6 s por navegador en CI, y juntos tardan entre 1,7 y 3,5 s aquí. Escrito así, pasa 9 de 9 en los tres navegadores y falla con la mutación C02. Sin la espera casi no ahorra.</p>',
        },
        {
          label: 'Plan de corrección',
          html: '<p><b>Fase 5, lentas.</b> LEN-EP1.</p><p><b>Crear primero:</b> que esa prueba retenga su propia respuesta; después, quitar la espera. <b>Antes:</b> 77,4 s. <b>Después:</b> 52,9 s. <b>Ahorro esperado:</b> unos 24 s por navegador en los casos de este PR, sin quitar ninguna prueba. Lo que ahorra en el resto de la suite no se midió.</p>',
        },
      ],
      stLabel: 'Abierto',
    },
    {
      code: 'INV-EP1',
      title:
        'Un campo que guarda su valor vuelve con el del host cuando una regla dejó la fila sin ese dato mientras estaba oculto',
      sev: 'mejora',
      cat: 'pruebas',
      st: 'corregido',
      audit: 'test-audit-pr236',
      sections: [
        {
          label: 'Área',
          html: '<p>Huecos. Es la librería la que falla, no una prueba: apareció al escribir la de HUE-EP2.</p>',
        },
        {
          label: 'Dónde',
          html: '<p><code>packages/luna-react/src/client/hook/use-value.ts:153</code>, <code>held === undefined</code> en <code>isUntouched</code>.</p>',
        },
        {
          label: 'Qué pasa',
          html: "<p>En <code>/</code>, donde el host entrega <code>value</code> una sola vez: una fila con <code>{ kind: 'cat', note: 'Old' }</code> y <code>note</code> con <code>advanced.keepValue</code>. Alguien escribe <code>dog</code>, una regla oculta la nota, otra regla da la fila <code>{ kind: 'cat' }</code> sin nota y la nota se muestra otra vez: aparece <code>Old</code>. Si la nota nunca se ocultó, queda vacía, que es lo que dice <code>docs/events/change.md</code> («leaves the rest empty, rather than keeping what the previous row in that position had»).</p><p>Con la librería de <code>main</code> pasa igual: este PR no lo trajo.</p>",
        },
        {
          label: 'Evidencia',
          html: '<p>De dos casos escritos para verlo, el del campo oculto fallaba en este PR y en <code>main</code> (se esperaba vacío, salía <code>Old</code>); el del campo que nunca se ocultó pasaba en los dos. Quitando <code>held === undefined</code> pasaba el primero, y ninguna prueba de los 9 archivos ni unitaria lo notaba en ningún navegador.</p>',
        },
        {
          label: 'Propuesta',
          html: '<p>Decidir si es un defecto que vale la pena corregir. No se buscó para qué más sirve esa condición, así que quitarla no es todavía la corrección.</p>',
        },
        {
          label: 'Corrección',
          html: '<p><code>0536a48f</code>, con BUG-ED1. Era un defecto, y de la misma causa: lo que la regla dio también se le dice al host, así que lo que él todavía tiene de la fila de antes ya no cuenta. <b>Antes:</b> aparecía Old. <b>Después:</b> la nota sale vacía. Prueba: <code>tests/e2e/list-rule-rows-uncontrolled.spec.ts :: leave blank a field put away in a row the host still has</code>.</p>',
        },
      ],
      stLabel: 'Corregido en #236',
    },
  ],
}
