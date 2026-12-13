# Dot · Base y primer piloto
Rama de trabajo: dot/lote-01. Mis 23 claves: ACF-0901, ACA-0907, SCH-1024, ACF-0902, AEC-1008, ACF-0903, ACF-0904, SCC-1005, ACD-0908, ACF-0905, SCD-1027, SCD-1022, SCC-1010, AEC-1061, SCC-1007, SCD-1015, SCA-1026, SCD-1011, SCD-1016, ACA-0909, SCC-1023, SCA-1002 y AEB-1055.

Propuesta de contrato: [contrato.md](../contrato.md). AEC-1008 es el primer piloto, todavía sin revisión cruzada. Los recursos externos en estado pendiente requieren comprobar la lección final, no solo su ficha. El laboratorio de cuentas T es la práctica gratuita integrada. El siguiente paso es confirmar el contrato con Muse y validar enlaces y accesibilidad antes de marcar la ficha como revisada. Los demás cursos están indexados, no completos.

Verificación local: lint, TypeScript estricto, validación del índice y compilación. Vitest: 8 pruebas. Playwright/Chromium: 4 pruebas, navegación y laboratorio a 360, 768 y 1440 px, restauración del avance y funcionamiento sin almacenamiento. No se ha ejecutado CI remoto ni revisión de Muse.

## Lote 02
Rama de trabajo local: `dot/lote-02`, sobre `dot/lote-01`. Cuatro fichas nuevas en borrador (19 unidades), con prácticas interactivas: secante/tangente (ACF-0901), mapa de dilemas (ACA-0907), organigrama (SCH-1024), sumas de Riemann (ACF-0902). El repositorio remoto no se modificó.

Programas consultados: ACF-0901 (TecNM Apatzingán, mayo 2016, pp. 4–5), ACA-0907 (TecNM Tláhuac, mayo 2016, pp. 4–5), SCH-1024 (TecNM Ciudad Hidalgo, mayo 2016, pp. 5–6) y ACF-0902 (TecNM Apizaco, diciembre 2017, pp. 4–5). Las referencias iniciales de cálculo en la malla no devolvieron un PDF utilizable; estas copias verifican clave y créditos. Donde el PDF repite una numeración, la ficha lo indica sin duplicar el identificador interno. Los catálogos de recursos pendientes no constituyen prueba de la lección final ni de su gratuidad.

Siguiente orden después de integrar y revisar este lote: ACF-0903 Álgebra Lineal, ACF-0904 Cálculo Vectorial, SCC-1005 Cultura Empresarial y ACD-0908 Desarrollo Sustentable.

## Lote 03
ACF-0903 Álgebra Lineal, ACF-0904 Cálculo Vectorial, SCC-1005 Cultura Empresarial y ACD-0908 Desarrollo Sustentable: 20 unidades en borrador, con cuatro herramientas originales. Alternativas de programa comprobadas: se usa Tepic para Cálculo Vectorial y Desarrollo Sustentable por problemas en las referencias iniciales; Álgebra Lineal conserva la edición institucional consultada, sin afirmar que sea la última. Pendientes: contrastar versiones y recursos externos todavía marcados para comprobar; revisión cruzada. Siguiente lote: ACF-0905, SCD-1027, SCD-1022 y SCC-1010.

## Lote 04
ACF-0905 Ecuaciones Diferenciales, SCD-1027 Tópicos Avanzados de Programación, SCD-1022 Simulación y SCC-1010 Graficación: 20 unidades en borrador, con cuatro prácticas funcionales (Euler, traza de eventos, cola reproducible y transformaciones gráficas). Se identifican erratas de numeración y claves en los programas sin mezclarlas con versiones de otras fechas. Los recursos de terceros deben revisarse antes de marcar las fichas como revisadas; para SimPy se señala que el ejemplo está en inglés y no reproduce nuestro mismo modelo. Siguiente lote: AEC-1061, SCC-1007, SCD-1015 y SCA-1026.

## Lote 05 · Sistemas operativos, software y autómatas

- AEC-1061 (6 unidades, §6 p. 4), SCC-1007 (5, pp. 5–6), SCD-1015 (6, pp. 5–6) y SCA-1026 (4, pp. 5–6): 21 unidades, 152 entradas numeradas, 42 ejercicios y 63 preguntas originales. PDF TecNM mayo 2016, copia de Tepic idéntica byte a byte a la referencia inicial de MALLA de cada clave. Sin temario local adicional corroborado en esta búsqueda. Semestres, nombres de retícula y créditos del índice TSJ: no se usa el orden de otra sede. AEC-1061 lleva «I» en el PDF, pero no en la retícula TSJ. SCA-1026 §6, 3.1 dice «Propietarios», aunque el título y las actividades describen software libre; la discrepancia se anota sin quitar el nodo.
- Labs: comparación FCFS/Round Robin para un núcleo, clasificación y criterios observables, traza y diagrama AFD, permisos octales de un árbol ficticio. Los laboratorios internos son prácticas gratuitas; no requieren sesión ni acceso al sistema real.
- Consultados sin iniciar sesión los programas y nueve complementos de MIT, Wisconsin, GNU, JFLAP y Microsoft Learn. La página de recursos de SWEBOK respondió 403 desde el entorno de verificación, no se enlaza como accesible. Pendientes: cursos integrales en español para las cuatro claves, licencias de complementos, otra práctica interactiva externa sin instalación y revisión cruzada. JFLAP externo requiere instalación; se ofrece también el simulador interno.
- Pasaron lint, tipado estricto, contenido, build, 56 Vitest y 20 Playwright. Lote nuevo probado a 360 px; 768/1440 px y almacenamiento bloqueado en pruebas globales. Quedan revisión manual de lector de pantalla, teclado y zoom, y capturas para revisión visual.
- Siguiente lote: SCD-1011, SCD-1016, ACA-0909 y SCC-1023.

## Lote 06 · Ingeniería, compiladores, investigación y sistemas programables

- SCD-1011: 4 unidades, §6 p. 5, PDF TecNM Tláhuac con clave en portada; el vínculo inicial de Tlalnepantla redirigió al portal HTML. Se conserva SCD-1011 según MALLA y portada oficial aunque el listado de Tepic muestre SCD-1012. Se presenta IEEE 830 como antecedente histórico, no como norma vigente.
- SCD-1016: 4 unidades, §6 pp. 4–5, PDF TecNM Tepic. La liga inicial de Zongolica respondió 503 durante la comprobación. La entrada «Postfija» aparece rotulada 2.2.3 en el PDF, colisionando con «Triplos»; se registra como 2.1.3 y se explica la errata junto al texto.
- ACA-0909: 3 unidades, §6 pp. 4–5. La referencia inicial de San Martín abre una ficha PDF de 2 páginas con clave y créditos, no el programa completo. Se usa el programa general TecNM de Tepic (9 páginas); los casos y rúbricas propios no sustituyen una revisión del protocolo.
- SCC-1023: 6 unidades, §6 pp. 5–6, PDF TecNM Tláhuac, clave SCC comprobada en portada. Las prácticas en la web usan lecturas inventadas e indicadores virtuales y no controlan hardware.
- Total: 17 unidades, 144 entradas numeradas, 34 ejercicios y 51 preguntas. Nueve complementos abiertos comprobados sin sesión (MIT, Robert Nystrom, Purdue, Arduino), en inglés. No se publicó el PDF de OMG que respondió 403 ni el recurso UNAM que respondió 503. Pendientes cursos y manuales equivalentes en español, licencias específicas y revisión cruzada.
- Herramientas: diagrama de secuencia desde mensajes, traducción aritmética sin ejecución, lista de coherencia objetivo/método y simulador de sensor/LED con histéresis. Pasaron lint, tipado estricto, validación, build, 68 Vitest y 24 Playwright. Laboratorios nuevos a 360 px y flujos globales a 768/1440 px. Quedan comprobación manual de lector de pantalla/zoom, capturas y revisión cruzada.
- Siguiente y último lote de fichas de Dot: SCA-1002 y AEB-1055. Separado de la integración y revisión pendientes de ambas partes.

## Lote 07 · Administración de Redes y Programación Web

- SCA-1002 (4 unidades, §6 p. 5): PDF TecNM mayo 2016 de Tláhuac, idéntico a la copia de San Martín. La referencia inicial de Zongolica respondió 503 desde la nube. La portada imprime SATCA 0-0-4 y la retícula del TSJ p. 2 imprime 0-4-4; ambas dan 4 créditos. Se usa la retícula del TSJ para carga y el programa para contenidos. El laboratorio calcula disponibilidad observada, cobertura y rango que producen los intervalos sin datos, sin conectar ni inspeccionar redes.
- AEB-1055 (5 unidades, §6 pp. 3–4): PDF mayo 2016 de Tlajomulco con clave, 1-4-5 y aplicabilidad a ISC y TIC. La referencia inicial de Chilpancingo respondió 503 desde la nube. El laboratorio admite un subconjunto de HTML y CSS sin JavaScript, enlaces, documentos remotos ni formularios; la previsualización usa un iframe aislado.
- 9 unidades, 51 entradas numeradas, 18 ejercicios y 27 preguntas en este lote. Nueve complementos consultados sin sesión para las nuevas materias y tres refuerzos de UNAM para ética, administración y partida doble. Los dos materiales de Google Cloud en español que devolvieron 403 se sustituyeron por capítulos abiertos en inglés de Google SRE.
- La [entrega de Dot](entrega-dot.md) enumera las 23 fichas, pruebas y pendientes. La actividad de revisión cruzada con Muse no se da por concluida.

### Comprobación posterior de enlaces

Los 11 elementos pendientes de ACA-0907, ACF-0903, AEC-1008 y SCH-1024 ahora apuntan a contenido legible sin iniciar sesión: diez destinos no comprobados o indirectos se sustituyeron por lecciones, capítulos o textos institucionales; se conservó el índice de Fundamentos de Administración y se abrió al menos un módulo. Se usan UNAM y UnADM, sin atribuir una matrícula, licencia de reproducción, recorrido completo, revisión curricular cruzada ni validez normativa actual a los documentos contables. No cambió el estado en borrador de las fichas.
