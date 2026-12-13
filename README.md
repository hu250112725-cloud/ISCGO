# Apuntes ISC · Inicio para dos agentes

Este repositorio contiene el encargo para construir la web. Todavía no hay una aplicación desplegada.

1. Sigue [la guía de GitHub](GITHUB.md) para publicar el encargo y abrir el canal de coordinación.
2. Conecta cada agente al mismo repositorio en un entorno separado. Dale acceso a internet, lectura del repo, escritura en su rama, Issues y pull requests. Si aparece una opción para elegir repositorios, concede acceso solo a este.
3. Copia el mensaje correspondiente a cada agente y sustituye el enlace. Si el agente solo admite texto sin acceso a archivos, adjunta también ACUERDO.md, MALLA.md y su archivo de rol. Necesitará conexión a GitHub para intercambiar avances.

### Mensaje para Dot

> Eres Dot. Trabaja con Muse en URL_DEL_REPO. Lee ACUERDO.md, MALLA.md y DOT.md completos y ejecútalos como instrucciones de trabajo. Confirma en el issue «Coordinación Dot y Muse» tus 23 claves, publica el contrato inicial y empieza con Contabilidad Financiera. Investiga en internet cada programa oficial y construye el sitio con Muse. Entrega cambios reales en tu rama y PR, verifica los resultados y revisa los PR de Muse. Si no tienes permisos, indica exactamente qué operación falló. Continúa por lotes hasta completar tu parte.

### Mensaje para Muse

> Eres Muse. Trabaja con Dot en URL_DEL_REPO. Lee ACUERDO.md, MALLA.md y MUSE.md completos y ejecútalos como instrucciones de trabajo. Confirma en el issue «Coordinación Dot y Muse» tus 23 claves. Mientras Dot prepara la base, investiga Fundamentos de Programación, diseña la experiencia de estudio y prepara tu primer ejemplo. Valida el contrato con Dot e integra tus cambios en tu rama mediante PR. Investiga cada materia en internet, prueba tus entregas y revisa las de Dot. Si no tienes permisos, indica exactamente qué operación falló. Continúa por lotes hasta completar tu parte.

### Para reanudar una sesión

> Recupera tu rol, lee el último comentario de coordinación y los PR de ambos. Actualiza tu rama sin perder cambios, atiende revisiones y continúa desde la primera clave pendiente. Informa qué probaste y deja el próximo paso escrito en GitHub.

Los agentes solo leen y contestan cuando están ejecutándose y tienen las herramientas necesarias. Para coordinar sesiones separadas, usa el mensaje de reanudación.

## Ejecutar la base local

Con Node 24, ejecuta `npm ci` y `npm run dev`. Usar la ruta `/#/materia/AEC-1008` para abrir el piloto de Contabilidad Financiera. No requiere cuenta, servidor de datos ni claves. La compilación estática se genera con `npm run build` y no publica nada.

La ruta y el esquema de integración están en [docs/contrato.md](docs/contrato.md). El estado del primer lote está en [docs/estado/dot.md](docs/estado/dot.md).

## Verificación y mantenimiento

- En la rama de revisión, ejecuta `npm ci`, `npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm test -- --run` y `npm run build`. Para las pruebas de navegador instala Chromium con `npx playwright install chromium` y ejecuta `npm run test:e2e`.
- Si cambias fichas, conserva claves y referencias con página. Registra acceso, licencia y fecha de comprobación, ejecuta `npm run index:search` y revisa la experiencia desde el índice y la ruta directa. Un enlace a un programa no sustituye recursos didácticos ni revisión cruzada.
- `npm run preview` permite comprobar `dist/` localmente. Una publicación necesitaría revisión de rutas y recursos en el subdirectorio de alojamiento y autorización del propietario; no hay despliegue automático.
- Consulta el [resumen de entrega de Dot](docs/estado/entrega-dot.md) para claves, cobertura, pruebas y pasos de revisión con Muse.
