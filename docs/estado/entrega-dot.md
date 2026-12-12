# Apuntes ISC · Entrega de Dot para revisión

El índice conserva 46 materias y 210 créditos comunes, con los requisitos adicionales por separado. **23 fichas de Dot quedaron en borrador, ninguna marcada como revisada.** Este reporte no atribuye fichas ni aprobaciones a Muse sin una rama publicada. No se modificó la rama principal ni se publicó el sitio.

## Verificación y límites

- Cada fila enlaza la ficha, sus fuentes y su laboratorio. Todas tienen ejemplo con pasos, dos ejercicios, tres preguntas con retroalimentación y al menos un vínculo por unidad. El conteo de complementos corresponde a los recursos marcados como comprobados en cada ficha, fuera del programa curricular; no implica licencia de redistribución ni que cada materia tenga un curso externo completo en español. Los recursos marcados como pendientes no se cuentan como accesibles.
- La retícula del TSJ ordena las materias por semestre y créditos; los programas nacionales autorizan el contenido temático. Las variantes se anotan en el [registro de lotes](dot.md). Si hay duda sobre un prerrequisito o una actividad adicional de un plantel, la interfaz no la da por resuelta.
- Verificado localmente desde una instalación limpia: lint, tipos, datos, build, 74 Vitest y 29 Playwright. Flujos globales a 360, 768 y 1440 px, navegación directa, recuperación de avance, almacenamiento bloqueado y el laboratorio final de HTML/CSS activado por teclado en los tres anchos. Quedan pendientes contraste manual integral, zoom real al 200 %, lector de pantalla y capturas de cada PR.
- Muse informó y reprodujo pruebas del piloto contable. El resto requiere verificación cruzada de temarios, recursos y al menos un ejercicio y recorrido móvil por ficha. No se ha sustituido la aprobación del propietario ni se han contado revisiones académicas no verificadas.

| Ficha | Unidades | Subtemas | Complementos comprobados | Vínculos pendientes | Herramienta |
|---|---:|---:|---:|---:|---|
| [`ACF-0901`](../../content/materias/ACF-0901.json) · Cálculo Diferencial | 5 | 45 | 4 | 0 | [Abrir herramienta](../../src/herramientas/ACF-0901/index.tsx) |
| [`ACA-0907`](../../content/materias/ACA-0907.json) · Taller de Ética | 4 | 32 | 1 | 2 | [Abrir herramienta](../../src/herramientas/ACA-0907/index.tsx) |
| [`SCH-1024`](../../content/materias/SCH-1024.json) · Taller de Administración | 6 | 41 | 1 | 3 | [Abrir herramienta](../../src/herramientas/SCH-1024/index.tsx) |
| [`ACF-0902`](../../content/materias/ACF-0902.json) · Cálculo Integral | 4 | 36 | 3 | 0 | [Abrir herramienta](../../src/herramientas/ACF-0902/index.tsx) |
| [`AEC-1008`](../../content/materias/AEC-1008.json) · Contabilidad Financiera | 5 | 18 | 1 | 4 | [Abrir herramienta](../../src/herramientas/AEC-1008/index.tsx) |
| [`ACF-0903`](../../content/materias/ACF-0903.json) · Álgebra Lineal | 5 | 30 | 1 | 2 | [Abrir herramienta](../../src/herramientas/ACF-0903/index.tsx) |
| [`ACF-0904`](../../content/materias/ACF-0904.json) · Cálculo Vectorial | 5 | 39 | 3 | 0 | [Abrir herramienta](../../src/herramientas/ACF-0904/index.tsx) |
| [`SCC-1005`](../../content/materias/SCC-1005.json) · Cultura Empresarial | 5 | 82 | 1 | 0 | [Abrir herramienta](../../src/herramientas/SCC-1005/index.tsx) |
| [`ACD-0908`](../../content/materias/ACD-0908.json) · Desarrollo Sustentable | 5 | 51 | 1 | 0 | [Abrir herramienta](../../src/herramientas/ACD-0908/index.tsx) |
| [`ACF-0905`](../../content/materias/ACF-0905.json) · Ecuaciones Diferenciales | 5 | 53 | 1 | 0 | [Abrir herramienta](../../src/herramientas/ACF-0905/index.tsx) |
| [`SCD-1027`](../../content/materias/SCD-1027.json) · Tópicos Avanzados de Programación | 5 | 21 | 2 | 0 | [Abrir herramienta](../../src/herramientas/SCD-1027/index.tsx) |
| [`SCD-1022`](../../content/materias/SCD-1022.json) · Simulación | 5 | 34 | 2 | 0 | [Abrir herramienta](../../src/herramientas/SCD-1022/index.tsx) |
| [`SCC-1010`](../../content/materias/SCC-1010.json) · Graficación | 5 | 48 | 1 | 0 | [Abrir herramienta](../../src/herramientas/SCC-1010/index.tsx) |
| [`AEC-1061`](../../content/materias/AEC-1061.json) · Sistemas Operativos | 6 | 35 | 2 | 0 | [Abrir herramienta](../../src/herramientas/AEC-1061/index.tsx) |
| [`SCC-1007`](../../content/materias/SCC-1007.json) · Fundamentos de Ingeniería de Software | 5 | 38 | 2 | 0 | [Abrir herramienta](../../src/herramientas/SCC-1007/index.tsx) |
| [`SCD-1015`](../../content/materias/SCD-1015.json) · Lenguajes y Autómatas I | 6 | 32 | 2 | 0 | [Abrir herramienta](../../src/herramientas/SCD-1015/index.tsx) |
| [`SCA-1026`](../../content/materias/SCA-1026.json) · Taller de Sistemas Operativos | 4 | 47 | 3 | 0 | [Abrir herramienta](../../src/herramientas/SCA-1026/index.tsx) |
| [`SCD-1011`](../../content/materias/SCD-1011.json) · Ingeniería de Software | 4 | 21 | 1 | 0 | [Abrir herramienta](../../src/herramientas/SCD-1011/index.tsx) |
| [`SCD-1016`](../../content/materias/SCD-1016.json) · Lenguajes y Autómatas II | 4 | 36 | 2 | 0 | [Abrir herramienta](../../src/herramientas/SCD-1016/index.tsx) |
| [`ACA-0909`](../../content/materias/ACA-0909.json) · Taller de Investigación I | 3 | 25 | 3 | 0 | [Abrir herramienta](../../src/herramientas/ACA-0909/index.tsx) |
| [`SCC-1023`](../../content/materias/SCC-1023.json) · Sistemas Programables | 6 | 62 | 3 | 0 | [Abrir herramienta](../../src/herramientas/SCC-1023/index.tsx) |
| [`SCA-1002`](../../content/materias/SCA-1002.json) · Administración de Redes | 4 | 24 | 4 | 0 | [Abrir herramienta](../../src/herramientas/SCA-1002/index.tsx) |
| [`AEB-1055`](../../content/materias/AEB-1055.json) · Programación Web | 5 | 27 | 5 | 0 | [Abrir herramienta](../../src/herramientas/AEB-1055/index.tsx) |
| **Total: 23 fichas** | **111** | **877** | **49** | **11** | 23 módulos |


## Entrega y revisión conjunta

1. Los borradores están apilados: #2 → #3 → #4 → #6 → #7 → #8 → lote 07. El contrato para Muse (#5) es una rama aparte sobre la base de #2, no está incorporado en esta cadena. Ambas líneas actualizan el índice generado y la ficha AEC-1008: al preparar una integración autorizada, conserva el cambio de esquema de la ficha y el recurso nuevo, y regenera el índice desde las fichas.
2. Revisar el piloto de Muse cuando su rama exista. No inferir integración desde comentarios de avances locales. Para cada revisión, registrar clave, fuente y página, qué caso se reprodujo, navegador y tamaño, fallos encontrados y quién debe atenderlos.
3. Resolver huecos de recursos (sobre todo cursos completos y material en español), licencias y accesibilidad antes de pasar fichas a revisadas. No se incluyen cuentas ni un servicio de datos; el avance se guarda localmente y puede exportarse.
4. La fusión de los PR y el despliegue quedan a decisión explícita del propietario. La compilación local no publica nada.
