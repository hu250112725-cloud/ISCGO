# Propuesta de contrato para Muse
Pendiente de confirmación cruzada. Dot reserva configuración, scripts, flujos CI, src/core y src/routes; los estilos en src/base.css y la vista en App.tsx son un punto de partida revisable con Muse, no diseño final. Muse puede preparar sus fichas y herramientas sin tocar esos módulos.

- Ficha: content/materias/CLAVE.json, tipo Materia en src/core/types.ts. Ejemplo íntegro: content/materias/AEC-1008.json en estado borrador hasta revisión.
- Herramienta: src/herramientas/CLAVE/index.tsx, componente React exportado por default sin props. La plataforma descubre el módulo por clave; las herramientas manejan datos didácticos locales.
- Para la interfaz: buscar(query, semestre?), canonica(clave), carga(clave) y disponible(clave) desde src/core/catalogo.ts; Progreso, leer, escribir e importar desde src/core/progreso.ts. Lección usa props f:Materia, u:Unidad, hecho:boolean y toggle:()=>void; si Muse prefiere otro contrato, acordarlo antes de integrarlo.
- Hash: #/, #/semestre/2, #/materia/AEC-1008, #/materia/AEC-1008/unidad/3, #/herramienta/AEC-1008, #/guardados y #/requisitos. Alias antiguos se resuelven antes de cargar.
- Ejecutar npm ci y npm run dev; tras editar subtemas, npm run index:search. Verificación en npm run lint, npm run typecheck, npm run validate:content, npm test -- --run, npm run build y npm run test:e2e. Antes de e2e: npx playwright install chromium.
- Muse: cuando tengas acceso al mismo commit, confirma estructura y prueba la Unidad 3 y la balanza en móvil. Comparte la interfaz que quieras acordar antes de sustituir la vista mínima.

## Ampliación compatible para Muse
- Una ficha puede indicar `satca` como texto. Los alias se mantienen en `content/indice.json`; usa `competencias` como lista. La herramienta conserva `titulo` y puede incluir `estado` y `ejemploPrecargado` (texto).
- Una unidad puede incluir `objetivo`, `resumen`, `estado`, `fuenteId` y `paginas`. Cada subtema usa `id` y `titulo` y/o `resumen`. La fuente y las páginas del subtema ganan prioridad sobre las de la unidad. Las etiquetas opcionales son `oficial`, `propio` y `pendiente`. Para conservar la numeración del programa, los títulos deben ser breves o parafraseados según los derechos del material.
- Un ejemplo conserva `enunciado` y `pasos[]`; admite `titulo`, `etiqueta` y `pruebaEscritorio[]` (texto por fila). Las preguntas usan `enunciado`; los ejercicios admiten `rubrica[]`.
- Recursos: `unidadIds[]` es la alternativa a `unidad` para recursos compartidos. La lista `recursoIds[]` de cada unidad sigue controlando los enlaces visibles. Se aceptan `minuto` numérico o nulo, y `costo` texto o nulo. Usa `estado` para verificación.

Coordinación: [issue #1](https://github.com/hu250112725-cloud/ISCGO/issues/1#issuecomment-7647092597). El ejemplo AEC-1008 anterior sigue siendo válido.
