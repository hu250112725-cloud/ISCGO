# Revisión cruzada de las 23 fichas de Muse

Fecha: 12 de diciembre de 2026. Base revisada: `b6cad27` del [PR #13](https://github.com/hu250112725-cloud/ISCGO/pull/13).

## Resultado

- **23 programas oficiales identificados.** Se descargó al menos un PDF institucional por ficha y se contrastaron clave, SATCA, presencia del temario y rango de las páginas que citan las unidades. Esto no es una aprobación editorial de cada explicación, ejercicio o página de subtema.
- **231 registros de recursos, 223 URL distintas** al quitar fragmentos. De los 231 registros, 195 devolvieron respuesta HTTP 200 sin un bloqueo detectado; en los 36 restantes no se confirmó el acceso desde el entorno de comprobación. Una respuesta 200 no confirma pertinencia, ausencia de registro ni licencia; un bloqueo no demuestra que el enlace esté roto.
- **Investigación de Operaciones, SCC-1013:** el programa del compendio empieza en la página 38 del archivo, y su temario en la 43 (página impresa 6). Los enlaces de las unidades ahora apuntan al PDF individual de Tepic, que sí abre en la página indicada. El compendio queda como corroboración.
- **Física General, SCF-1006:** el enlace de Tlajomulco no entregó el archivo en esta comprobación. Se usa la copia de Tepic de 15 páginas, cuyo texto coincide con la copia consultada de ITESCAM; se conserva el enlace original como referencia.
- **AED-1026 y SCC-1013:** las dos variantes históricas de Chilpancingo se quedan documentadas en `fuentesVariantesHttp`. No hace falta relajar HTTPS ni enlazar esas variantes desde las lecciones: hay programas institucionales activos por HTTPS.
- **Estado:** se mantienen las fichas en borrador. Quedan por revisar manualmente los recursos no confirmados, licencias y correspondencia exacta del texto de cada unidad con cada página citada. No se cambió `main` ni se publicó el sitio.

## Verificación por ficha

| Clave | Programa oficial consultado | PDF: total / inicio del temario | Recursos sin comprobar por HTTP |
| --- | --- | ---: | ---: |
| ACA-0910 | [Taller de Investigación II](https://www.lerdo.tecnm.mx/images/descargas/reticulas/ISIC-2010-224/ACA-0910_taller_de_investigacion_ii.pdf#page=4) | 9 / 4 | 1 |
| ACC-0906 | [Fundamentos de Investigación](https://st03.tepic.tecnm.mx/files/asignaturas/ACC-0906_Fundamentos_de_Investigacion.pdf#page=4) | 10 / 4 | 1 |
| AEC-1034 | [Fundamentos de Telecomunicaciones](https://www.gamadero.tecnm.mx/assets/pdf/temarios/ifer/5to/AEC-1034%20Fundamentos%20de%20Telecomunicaciones.pdf#page=3) | 8 / 3 | 3 |
| AEC-1058 | [Química](https://st03.tepic.tecnm.mx/files/asignaturas/AEC-1058_Quimica.pdf#page=4) | 10 / 4 | 0 |
| AED-1026 | [Estructura de Datos](https://st03.tepic.tecnm.mx/files/asignaturas/AED-1026_Estructura_de_Datos.pdf#page=4) | 9 / 4 | 0 |
| AED-1285 | [Fundamentos de Programación](https://st03.tepic.tecnm.mx/files/asignaturas/AED-1285_Fundamentos_de_Programacion.pdf#page=3) | 8 / 3 | 3 |
| AED-1286 | [Programación Orientada a Objetos](https://st03.tepic.tecnm.mx/files/asignaturas/AED-1286_Programacion_Orientada_a_Objetos.pdf#page=3) | 10 / 3 | 3 |
| AEF-1031 | [Fundamentos de Base de Datos](https://st03.tepic.tecnm.mx/files/asignaturas/AEF-1031_Fundamentos_de_Base_de_Datos.pdf#page=4) | 8 / 4 | 0 |
| AEF-1041 | [Matemáticas Discretas](https://st03.tepic.tecnm.mx/files/asignaturas/AEF-1041_Matematicas_Discretas.pdf#page=4) | 12 / 4 | 3 |
| AEF-1052 | [Probabilidad y Estadística](https://st03.tepic.tecnm.mx/files/asignaturas/AEF-1052_Probabilidad_y_Estadistica.pdf#page=4) | 11 / 4 | 1 |
| SCA-1025 | [Taller de Base de Datos](https://acapulco.tecnm.mx/wp-content/uploads/carreras/ingenieria_en_sistemas_computacionales/isc_Materias/5/Taller_de_base_de_datos.pdf#page=5) | 10 / 5 | 1 |
| SCB-1001 | [Administración de Base de Datos](https://tlahuac.tecnm.mx/PDFs/sistemascompetencias/Administracion%20deBase%20de%20Datos.pdf#page=5) | 11 / 5 | 3 |
| SCC-1012 | [Inteligencia Artificial](https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1012_Inteligencia_Artificial.pdf#page=5) | 11 / 5 | 0 |
| SCC-1013 | [Investigación de Operaciones](https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1013_Investigacion_de_operaciones.pdf#page=6) | 12 / 6 | 2 |
| SCC-1014 | [Lenguajes de Interfaz](https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1014_Lenguajes_de_Interfaz.pdf#page=4) | 9 / 4 | 1 |
| SCC-1017 | [Métodos Numéricos](https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1017_Metodos_Numericos.pdf#page=5) | 11 / 5 | 3 |
| SCC-1019 | [Programación Lógica y Funcional](https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1019_Programacion_Logica_y_Funcional.pdf#page=5) | 10 / 5 | 0 |
| SCD-1003 | [Arquitectura de Computadoras](https://tlahuac.tecnm.mx/PDFs/sistemascompetencias/5_SCD-1003.pdf#page=5) | 10 / 5 | 3 |
| SCD-1004 | [Conmutación y Enrutamiento en Redes de Datos](https://st03.tepic.tecnm.mx/files/asignaturas/SCD-1004_Conmutacion_y_Enrutamiento_en_Redes_de_Datos.pdf#page=4) | 9 / 4 | 1 |
| SCD-1018 | [Principios Eléctricos y Aplicaciones Digitales](https://iguala.tecnm.mx/pdf/sistemas/semestre4/principios.pdf#page=5) | 10 / 5 | 3 |
| SCD-1021 | [Redes de Computadoras](https://st03.tepic.tecnm.mx/files/asignaturas/SCD-1021_Redes_de_Computadoras.pdf#page=5) | 10 / 5 | 2 |
| SCF-1006 | [Física General](https://st03.tepic.tecnm.mx/files/asignaturas/SCF-1006_Fisica_General.pdf#page=6) | 15 / 6 | 0 |
| SCG-1009 | [Gestión de Proyectos de Software](https://www.lerdo.tecnm.mx/images/descargas/reticulas/ISIC-2010-224/SCG-1009_gestion_de_proyectos_de_software.pdf#page=5) | 10 / 5 | 2 |

## Recursos con acceso pendiente

No se muestra este resultado como rotura definitiva. Reprobar en navegador normal y solo después decidir si cambiar el enlace.

- **ACA-0910:** International standards for editors and authors: WCRI 2010 (bloqueo).
- **ACC-0906:** Ingeniería en Sistemas Computacionales — antecedentes y perfil de egreso (HTTP 503).
- **AEC-1034:** Teoría de la Comunicación: Material de clase (OCW UC3M) (HTTP 503); Teoría de la Comunicación: Cuestionarios web (OCW UC3M) (HTTP 503); Redes de computadoras (libro, repositorio UNESUM, 2018) (HTTP 503).
- **AED-1285:** PSeInt — características y funcionalidades (HTTP 403); PSeInt — documentación del pseudolenguaje (HTTP 403); PSeInt — ejemplo Subprocesos (HTTP 403).
- **AED-1286:** Introducción a la programación orientada a objetos (HTTP 503); Trail: Learning the Java Language — The Java Tutorials (bloqueo); Trail: Essential Java Classes — Table of Contents (bloqueo).
- **AEF-1041:** Matemáticas Discreta y Álgebra. Teoría y práctica por y para la computación y la ciberseguridad (sin respuesta); Electrónica Digital — Guía de aprendizaje (OCW UC3M) (HTTP 503); Matemáticas discretas (ficha Docencia Digital) (HTTP 503).
- **AEF-1052:** Apariencia Probabilidad / Calculadora de probabilidades (bloqueo).
- **SCA-1025:** MySQL 8.4 Reference Manual, Chapter 15: SQL Statements (HTTP 403).
- **SCB-1001:** Administración de los datos (módulo 5, PDF abierto) (bloqueo); MySQL 8.4 · Chapter 19 Replication (HTTP 403); MySQL 8.4 · §17.18 InnoDB Backup and Recovery (HTTP 403).
- **SCC-1013:** 3.- Programación lineal: ejercicios (bloqueo); Dirección de Operaciones: Stocks I (modelo EOQ y variantes) (HTTP 503).
- **SCC-1014:** IA-32 Assembly Language Reference Manual — Instruction Description (bloqueo).
- **SCC-1017:** Métodos Matemáticos en la Ingeniería (OCW, 2011) (HTTP 503); Método de la bisección (actividad GeoGebra) (bloqueo); Apuntes de cálculo numérico con aplicaciones sobre Euler Math Toolbox (UNPAedita, 2018) (HTTP 503).
- **SCD-1003:** Estructura de Computadores: Material de clase (HTTP 503); Arquitectura e Ingeniería de Computadores (2011) (HTTP 503); Arm Architecture Reference Manual for A-profile architecture (DDI 0487) (bloqueo).
- **SCD-1004:** IEEE GET Program 802 (HTTP 418).
- **SCD-1018:** Tinkercad Circuits — Autodesk (bloqueo); Los circuitos lógicos combinacionales — UOC (bloqueo); Sequential Logic — Kuphaldt / All About Circuits (bloqueo).
- **SCD-1021:** IEEE GET Program — estándares IEEE 802 (HTTP 418); Redes de Computadoras — libro en repositorio UNESUM (2018) (HTTP 503).
- **SCG-1009:** Declaratoria de vigencia NMX-I-059-2-NYCE-2016 (MoProSoft, parte 2) (HTTP 503); Transformando ideas en realidad: la gestión de proyectos (sin respuesta).
