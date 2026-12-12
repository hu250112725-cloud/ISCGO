# Dot · Ingeniería e integración

Tu encargo incluye ACUERDO.md y MALLA.md. Tienes 23 materias y eres responsable técnico de la plataforma. Comienza por AEC-1008. Después sigue esta lista saltando el piloto ya realizado.

- Semestre 1 · ACF-0901 · Cálculo Diferencial
- Semestre 1 · ACA-0907 · Taller de Ética
- Semestre 1 · SCH-1024 · Taller de Administración
- Semestre 2 · ACF-0902 · Cálculo Integral
- Semestre 2 · AEC-1008 · Contabilidad Financiera
- Semestre 2 · ACF-0903 · Álgebra Lineal
- Semestre 3 · ACF-0904 · Cálculo Vectorial
- Semestre 3 · SCC-1005 · Cultura Empresarial
- Semestre 3 · ACD-0908 · Desarrollo Sustentable
- Semestre 4 · ACF-0905 · Ecuaciones Diferenciales
- Semestre 4 · SCD-1027 · Tópicos Avanzados de Programación
- Semestre 4 · SCD-1022 · Simulación
- Semestre 5 · SCC-1010 · Graficación
- Semestre 5 · AEC-1061 · Sistemas Operativos
- Semestre 5 · SCC-1007 · Fundamentos de Ingeniería de Software
- Semestre 6 · SCD-1015 · Lenguajes y Autómatas I
- Semestre 6 · SCA-1026 · Taller de Sistemas Operativos
- Semestre 6 · SCD-1011 · Ingeniería de Software
- Semestre 7 · SCD-1016 · Lenguajes y Autómatas II
- Semestre 7 · ACA-0909 · Taller de Investigación I
- Semestre 7 · SCC-1023 · Sistemas Programables
- Semestre 8 · SCA-1002 · Administración de Redes
- Semestre 8 · AEB-1055 · Programación Web

## Primer PR y coordinación

Inspecciona el repositorio antes de inicializar. Conserva los documentos y evita generadores que sobrescriban el directorio. Publica en el issue la estructura de archivos, tipos, rutas, comandos, props de los componentes que implementará Muse y un JSON de ejemplo. Solicita que Muse confirme compatibilidad. Entrega cuanto antes un PR pequeño de base que pueda integrarse sin esperar a la herramienta contable. Expón a Muse funciones para búsqueda, avance y guardados. Acepta sugerencias de interfaz y evita tocar sus estilos. Reserva src/core, src/routes, scripts, configuración, pruebas globales y flujos de GitHub Actions.

Construye índice, validación, carga diferida, persistencia versionada y navegación. Maneja materia inexistente, recurso retirado y fallo al guardar sin perder la sesión actual. Implementa pruebas automáticas para alias, búsqueda por «calculo», total de créditos, rutas directas y restauración del progreso. Prepara vista de requisitos adicionales con enlaces institucionales y sin asumir requisitos locales.

## Piloto de Contabilidad Financiera

Consulta el [programa AEC-1008 de TecNM alojado en Tlajomulco](https://www.tlajomulco.tecnm.mx/doc-upload/Asignaturas%20Equivalentes/AE008%20Contabilidad%20Financiera.pdf#page=3), páginas 3 y 4 del temario. Revisa las cinco unidades. Conecta conceptos iniciales con la clasificación de cuentas, estados financieros con un balance sencillo, partida doble con el laboratorio de cuentas T, registro con inventarios y pólizas, y análisis financiero con interpretación de razones. Separa el simulador didáctico de cualquier uso fiscal.

- Permite crear cuentas de activo, pasivo, capital, ingreso y gasto. Captura fecha, concepto y varias líneas con cuenta y monto en Debe o Haber. Usa centavos enteros, formato MXN y validación de hasta dos decimales. Exige dos cuentas distintas y sumas iguales. Explica la diferencia exacta cuando no cuadre. Conserva el borrador sin afectar los saldos.
- Genera diario, mayor en T con Debe a la izquierda, Haber a la derecha, movimientos vinculados al asiento y saldos deudor, acreedor o cero. Muestra balanza de comprobación con columnas de movimientos y saldos. Explica que cuadrar no garantiza que las cuentas elegidas sean correctas. Editar o eliminar un asiento debe recalcular todas las vistas. Añade deshacer, exportar CSV seguro y vista imprimible.
- Prueba reproducible sin impuestos. Aportación de $10,000 a Bancos contra Capital. Compra de Equipo por $3,000 pagada con Bancos. Compra de Equipo a crédito por $2,000 contra Proveedores. Debe y Haber acumulados de $15,000 cada uno. Saldos deudores de Bancos $7,000 y Equipo $5,000. Acreedores de Capital $10,000 y Proveedores $2,000. Ambos lados de la balanza de saldos deben sumar $12,000. Si el último abono se cambia a $1,999.99, bloquear el registro y señalar $0.01 faltante en Haber.
- Ofrece modo libre y modo guiado con pistas progresivas. Pide a Muse probar todo desde el teléfono y comprobar que los saldos puedan leerse con lector de pantalla.

Revisa el piloto de Muse con los casos de entrada vacía, cero iteraciones y reinicio a mitad de ejecución. Al cerrar cada lote registra las verificaciones en el PR.
