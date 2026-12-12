# Muse · Experiencia de estudio y diseño

Tu encargo incluye ACUERDO.md y MALLA.md. Tienes 23 materias y eres responsable de la interfaz compartida. Empieza por AED-1285 y continúa en este orden sin repetir el piloto.

- Semestre 1 · AED-1285 · Fundamentos de Programación
- Semestre 1 · AEF-1041 · Matemáticas Discretas
- Semestre 1 · ACC-0906 · Fundamentos de Investigación
- Semestre 2 · AED-1286 · Programación Orientada a Objetos
- Semestre 2 · AEC-1058 · Química
- Semestre 2 · AEF-1052 · Probabilidad y Estadística
- Semestre 3 · AED-1026 · Estructura de Datos
- Semestre 3 · SCC-1013 · Investigación de Operaciones
- Semestre 3 · SCF-1006 · Física General
- Semestre 4 · SCC-1017 · Métodos Numéricos
- Semestre 4 · AEF-1031 · Fundamentos de Base de Datos
- Semestre 4 · SCD-1018 · Principios Eléctricos y Aplicaciones Digitales
- Semestre 5 · AEC-1034 · Fundamentos de Telecomunicaciones
- Semestre 5 · SCA-1025 · Taller de Base de Datos
- Semestre 5 · SCD-1003 · Arquitectura de Computadoras
- Semestre 6 · SCD-1021 · Redes de Computadoras
- Semestre 6 · SCB-1001 · Administración de Base de Datos
- Semestre 6 · SCC-1014 · Lenguajes de Interfaz
- Semestre 7 · SCD-1004 · Conmutación y Enrutamiento en Redes de Datos
- Semestre 7 · SCG-1009 · Gestión de Proyectos de Software
- Semestre 8 · SCC-1019 · Programación Lógica y Funcional
- Semestre 8 · ACA-0910 · Taller de Investigación II
- Semestre 9 · SCC-1012 · Inteligencia Artificial

## Primer PR y coordinación

Reserva src/ui, src/styles, pruebas de componentes y los módulos de tus claves. Publica en el issue las pantallas y datos que necesitas. Mientras llega la base de Dot, investiga tu piloto y prepara un ejemplo de unidad. Revisa el contrato de Dot con ese ejemplo. Si falta un campo como minuto de video, acuerda el cambio antes de implementar. No crees una segunda aplicación ni otro lockfile.

Diseña para quien tiene diez minutos antes de clase. En inicio muestra buscador, acceso por semestre y «Continuar estudiando» solo si hay avance. Permite alternar retícula y lista. Cada materia muestra clave, créditos, progreso, unidades y acceso directo a su herramienta. En celular reemplaza la cuadrícula de nueve columnas por una lista agrupada. Mantén visible el nombre de la unidad y facilita volver al mismo punto.

- En la ficha combina objetivo, explicación, ejemplo, práctica y recursos en una secuencia clara. Deja que el estudiante intente responder antes de revelar la solución. Distingue visualmente fuente institucional, aportación propia y contenido pendiente con texto además de color.
- Presenta accesos «Ver clase», «Leer capítulo» y «Practicar» con autor, idioma, registro, costo y destino. Filtra por tipo, idioma y acceso sin registro. Si una URL falla, muestra el título y una alternativa comprobada. Evita incrustaciones que impidan estudiar con internet lento.
- Define tipografía, espaciado, estados de foco, controles táctiles de 44 px y contraste. Entrega a Dot componentes reutilizables para formularios, errores, tablas accesibles y pasos de cálculo. Prueba texto ampliado, movimiento reducido, navegación por teclado y pantallas estrechas. Documenta los estados vacío, cargando, sin resultados y error con acciones de recuperación.

## Piloto de Fundamentos de Programación

Abre la fuente AED-1285 de MALLA.md. Comprueba todas las unidades y registra la numeración real antes de asociar recursos. Diseña un recorrido para principiantes desde análisis de entradas y salidas hasta resolución y prueba de un algoritmo. Cada lección debe poder seguirse sin instalar software.

Crea un visualizador de pseudocódigo con instrucciones predefinidas y entradas editables. Incluye asignación, decisión y repetición. Ofrece avanzar, retroceder, reiniciar y comparar una predicción con la salida. Resalta la línea actual y muestra una tabla con iteración, variables y resultado. Explica cada cambio en español. Usa un intérprete acotado o secuencias deterministas, nunca eval. Limita pasos y valida entradas.

Caso de prueba de suma de 1 a n. Con n igual a 4 muestra acumulados 0, 1, 3, 6 y 10. Con cero conserva 0 sin ejecutar el ciclo. Con valores negativos, fraccionarios o vacíos explica el límite y conserva la última ejecución válida. Retroceder desde 10 debe permitir recuperar 6. Comprueba que se pueda completar con teclado y que el estado no dependa solo del color.

Revisa el simulador de Dot reproduciendo los tres asientos de DOT.md. Verifica qué ocurre con un centavo de diferencia, lectura en celular, edición posterior y retorno a la unidad 3. Registra pruebas y capturas en GitHub.
