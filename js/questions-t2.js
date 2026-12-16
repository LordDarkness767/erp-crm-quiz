(function (root) {
  "use strict";

  const QUESTIONS = [
  {
    "id": "T2-02",
    "deck": 2,
    "slide": 2,
    "title": "Tipos de instalación",
    "difficulty": "Media-alta",
    "question": "¿Qué aspectos determina principalmente el tipo de instalación de un ERP-CRM?",
    "options": [
      "El número de usuarios, el presupuesto y el tiempo de implantación.",
      "La escalabilidad, el rendimiento, la disponibilidad y los costes.",
      "El número de módulos, el idioma y el formato de los informes.",
      "La marca de los servidores, el sistema operativo y el antivirus."
    ],
    "correct": 1,
    "explanation": "El tipo de instalación condiciona la escalabilidad, el rendimiento bajo carga, la disponibilidad, los costes de infraestructura y los requisitos técnicos. Las otras opciones mezclan criterios para elegir la instalación, parámetros de configuración o componentes técnicos."
  },
  {
    "id": "T2-03",
    "deck": 2,
    "slide": 3,
    "title": "Instalación monolítica",
    "difficulty": "Alta",
    "question": "Una empresa elige una instalación monolítica para reducir costes. ¿Qué contrapartida debe asumir?",
    "options": [
      "Mayor escalabilidad, rendimiento y tolerancia a fallos.",
      "Escalabilidad limitada, rendimiento pobre y mayor riesgo ante caídas.",
      "Mayor complejidad de instalación y coste inicial más elevado.",
      "Dependencia exclusiva de la nube y de internet."
    ],
    "correct": 1,
    "explanation": "En una instalación monolítica todos los componentes están en un mismo servidor. Es sencilla y barata inicialmente, pero tiene escalabilidad limitada, peor rendimiento y mayor riesgo si el servidor falla."
  },
  {
    "id": "T2-04",
    "deck": 2,
    "slide": 4,
    "title": "Instalación cliente-servidor",
    "difficulty": "Media-alta",
    "question": "Una empresa quiere separar la base de datos y la lógica de negocio en servidores, mientras los usuarios acceden mediante una interfaz web desde sus equipos. ¿Qué tipo de instalación describe esta arquitectura?",
    "options": [
      "En la nube.",
      "On-premise.",
      "Monolítica.",
      "Cliente-servidor."
    ],
    "correct": 3,
    "explanation": "La instalación cliente-servidor distribuye los componentes entre dos o más equipos: los servidores alojan la base de datos y la lógica de negocio, y los clientes acceden mediante interfaz gráfica o web. Ofrece mayor escalabilidad, rendimiento y tolerancia a errores, a cambio de más complejidad y coste."
  },
  {
    "id": "T2-05",
    "deck": 2,
    "slide": 5,
    "title": "Instalación en la nube",
    "difficulty": "Alta",
    "question": "Una startup quiere evitar inversión en infraestructura y escalar automáticamente. ¿Qué tipo de instalación encaja mejor y qué riesgo debe asumir?",
    "options": [
      "Cliente-servidor; riesgo de no poder acceder desde fuera.",
      "En la nube; riesgo de dependencia del proveedor y costes recurrentes.",
      "On-premise; riesgo de falta de escalabilidad y de seguridad.",
      "Monolítica; riesgo de depender de internet y del proveedor."
    ],
    "correct": 1,
    "explanation": "La instalación en la nube se aloja en un entorno público o privado y se accede por internet. Reduce infraestructura y mantenimiento y escala automáticamente, pero depende del proveedor, plantea riesgos de seguridad y privacidad y genera gastos por licencias y uso."
  },
  {
    "id": "T2-06",
    "deck": 2,
    "slide": 6,
    "title": "Criterios de selección del tipo de instalación",
    "difficulty": "Media-alta",
    "question": "Una empresa tiene 80 usuarios únicos, pero solo 25 coinciden trabajando al mismo tiempo; dispone de poco presupuesto y exige alta seguridad. ¿Qué factor del tema matiza principalmente el dimensionamiento de la instalación?",
    "options": [
      "El tiempo de implantación.",
      "El número de usuarios únicos.",
      "El número de usuarios concurrentes.",
      "El tipo de empresa."
    ],
    "correct": 2,
    "explanation": "El tema distingue entre usuarios únicos y concurrentes. Para dimensionar la instalación y el rendimiento bajo carga, lo relevante es cuántos usuarios coinciden usando el sistema a la vez (concurrentes), no solo cuántos usuarios distintos existen. El presupuesto, el tiempo de implantación y los requisitos de seguridad también son criterios, pero la pregunta se centra en el dimensionamiento."
  },
  {
    "id": "T2-07",
    "deck": 2,
    "slide": 7,
    "title": "Módulos a instalar de un ERP",
    "difficulty": "Media-alta",
    "question": "¿Cuál de los siguientes módulos se encarga de la relación con los clientes dentro de un ERP?",
    "options": [
      "CRM.",
      "TMS.",
      "MP.",
      "WMS."
    ],
    "correct": 0,
    "explanation": "El módulo CRM gestiona contactos, interacciones, campañas de marketing y atención al cliente. WMS es gestión de almacenes, TMS gestión de transporte y MP producción."
  },
  {
    "id": "T2-08",
    "deck": 2,
    "slide": 8,
    "title": "Módulo de ventas (SD)",
    "difficulty": "Media-alta",
    "question": "Una empresa quiere reducir el ciclo de ventas, hacer seguimiento de presupuestos y pedidos y mejorar la facturación. ¿Qué módulo debe priorizar?",
    "options": [
      "SD.",
      "SCM.",
      "HRM.",
      "BI."
    ],
    "correct": 0,
    "explanation": "El módulo de ventas (SD) incluye gestión de clientes, presupuestos, pedidos, seguimiento de ventas, facturación e informes. Sus beneficios incluyen aumentar ventas, mejorar la satisfacción y optimizar el ciclo de ventas."
  },
  {
    "id": "T2-09",
    "deck": 2,
    "slide": 9,
    "title": "Módulo de proveedores (SCM)",
    "difficulty": "Media-alta",
    "question": "Una empresa quiere reducir costes de compra, optimizar el nivel de inventario y mejorar la eficiencia de la cadena de suministro. ¿Qué módulo debe priorizar?",
    "options": [
      "PMO.",
      "BI.",
      "CRM.",
      "SCM."
    ],
    "correct": 3,
    "explanation": "El módulo de proveedores (SCM) gestiona proveedores, solicitudes de compra, recepción de mercancías, control de pagos, optimización de inventarios e informes de compras. Sus beneficios incluyen reducir costes de compra y riesgos."
  },
  {
    "id": "T2-10",
    "deck": 2,
    "slide": 10,
    "title": "Módulo de almacenes (WMS)",
    "difficulty": "Media-alta",
    "question": "Una empresa necesita controlar existencias, ubicaciones y movimientos de recepción y expedición en varios almacenes. ¿Qué módulo es el más adecuado?",
    "options": [
      "MP.",
      "GA/FA.",
      "WMS.",
      "CRM."
    ],
    "correct": 2,
    "explanation": "El módulo WMS gestiona inventarios, recepción y expedición de mercancías, ubicación y seguimiento de productos, control de stock e informes de inventario. Sus beneficios incluyen reducir costes de inventario y pérdidas."
  },
  {
    "id": "T2-11",
    "deck": 2,
    "slide": 11,
    "title": "Módulo de producción (MP)",
    "difficulty": "Media-alta",
    "question": "Una fábrica necesita planificar la producción, programar tareas, controlar procesos y hacer seguimiento de la planta. ¿Qué módulo debe implantar?",
    "options": [
      "TMS.",
      "WMS.",
      "SD.",
      "MP."
    ],
    "correct": 3,
    "explanation": "El módulo de producción (MP) cubre planificación de la producción, programación de tareas, control de procesos, seguimiento de la producción, control de planta e informes. Busca aumentar la productividad y reducir costes y tiempos."
  },
  {
    "id": "T2-12",
    "deck": 2,
    "slide": 12,
    "title": "Módulo de contabilidad/finanzas (GA/FA)",
    "difficulty": "Media-alta",
    "question": "Una empresa necesita conciliar bancos, controlar cobros y pagos y facilitar la auditoría. ¿Qué módulo es el más adecuado?",
    "options": [
      "SCM.",
      "WMS.",
      "GA/FA.",
      "PMO."
    ],
    "correct": 2,
    "explanation": "El módulo de contabilidad/finanzas (GA/FA) gestiona cuentas, facturas, control de caja (pagos y cobros), conciliación bancaria e informes financieros. Sus beneficios incluyen precisión financiera, control de flujos y facilidad de auditoría."
  },
  {
    "id": "T2-13",
    "deck": 2,
    "slide": 13,
    "title": "Módulo de relación con los clientes (CRM)",
    "difficulty": "Media-alta",
    "question": "Una empresa quiere gestionar contactos, campañas de marketing, atención al cliente e informes de rendimiento. ¿Qué módulo del ERP cubre estas funciones?",
    "options": [
      "HRM.",
      "WMS.",
      "PMO.",
      "CRM."
    ],
    "correct": 3,
    "explanation": "El módulo CRM del ERP incluye gestión de contactos, seguimiento de interacciones, campañas de marketing, atención al cliente e informes de rendimiento. Sus beneficios incluyen fidelización, aumento de ventas y reducción de costes de marketing."
  },
  {
    "id": "T2-14",
    "deck": 2,
    "slide": 14,
    "title": "Módulo de gestión de proyectos (PMO)",
    "difficulty": "Media-alta",
    "question": "Una consultora necesita planificar proyectos, asignar recursos, seguir el progreso y controlar el presupuesto de cada proyecto. ¿Qué módulo debe utilizar?",
    "options": [
      "PMO.",
      "SCM.",
      "BI.",
      "HRM."
    ],
    "correct": 0,
    "explanation": "El módulo PMO cubre planificación de proyectos, asignación de recursos, seguimiento del progreso, control presupuestario e informes. Sus beneficios incluyen mayor eficiencia, reducción de costes y entrega puntual."
  },
  {
    "id": "T2-15",
    "deck": 2,
    "slide": 15,
    "title": "Módulo de recursos humanos (HRM)",
    "difficulty": "Media-alta",
    "question": "¿Qué módulo gestiona nóminas, personal, reclutamiento, formación y desarrollo?",
    "options": [
      "TMS.",
      "CRM.",
      "WMS.",
      "HRM."
    ],
    "correct": 3,
    "explanation": "El módulo HRM gestiona nóminas, personal, reclutamiento y selección, formación y desarrollo, e informes de RRHH. Sus beneficios incluyen satisfacción de los empleados, reducción de rotación y cumplimiento normativo."
  },
  {
    "id": "T2-16",
    "deck": 2,
    "slide": 16,
    "title": "Módulo de logística (TMS)",
    "difficulty": "Media-alta",
    "question": "Una distribuidora necesita planificar el transporte, gestionar flotas, seguir envíos y controlar costes de transporte. ¿Qué módulo es el más adecuado?",
    "options": [
      "SCM.",
      "WMS.",
      "PMO.",
      "TMS."
    ],
    "correct": 3,
    "explanation": "El módulo de logística (TMS) cubre planificación del transporte, gestión de flotas, seguimiento de envíos, control de costes e informes. Sus beneficios incluyen optimizar rutas, reducir costes y mejorar el servicio al cliente."
  },
  {
    "id": "T2-17",
    "deck": 2,
    "slide": 17,
    "title": "Módulo de inteligencia de negocio (BI)",
    "difficulty": "Media-alta",
    "question": "La dirección quiere analizar datos, generar informes, crear cuadros de mando y apoyar la toma de decisiones. ¿Qué módulo debe priorizar?",
    "options": [
      "HRM.",
      "BI.",
      "SD.",
      "MP."
    ],
    "correct": 1,
    "explanation": "El módulo BI se centra en análisis de datos, generación de informes, cuadros de mando, visualización y apoyo a la toma de decisiones. Sus beneficios incluyen identificar oportunidades, optimizar el rendimiento y reducir riesgos."
  },
  {
    "id": "T2-18",
    "deck": 2,
    "slide": 18,
    "title": "Taxonomía de los módulos",
    "difficulty": "Alta",
    "question": "¿Qué diferencia a los módulos transaccionales de los analíticos?",
    "options": [
      "Los analíticos sustituyen a los transaccionales en producción.",
      "Los transaccionales registran operaciones; los analíticos analizan los datos para decidir.",
      "Los transaccionales solo sirven para informes; los analíticos registran ventas.",
      "Ambos son idénticos y no se pueden combinar entre sí."
    ],
    "correct": 1,
    "explanation": "Los módulos transaccionales registran operaciones como ventas, compras o movimientos de almacén. Los analíticos analizan los datos transaccionales para identificar tendencias, mejorar decisiones y optimizar procesos. Son complementarios."
  },
  {
    "id": "T2-19",
    "deck": 2,
    "slide": 19,
    "title": "Interconexión de los módulos",
    "difficulty": "Media-alta",
    "question": "Si se registra una venta en el módulo de ventas de un ERP integrado, ¿qué debería ocurrir?",
    "options": [
      "La venta se actualiza automáticamente en almacén y contabilidad.",
      "Solo se actualiza el módulo de recursos humanos y nóminas.",
      "Se bloquea el módulo de compras hasta cerrar la venta.",
      "Nada, cada módulo es independiente y no comparte datos."
    ],
    "correct": 0,
    "explanation": "Los módulos de un ERP están interconectados. Una venta puede actualizar automáticamente el stock en el módulo de almacén y generar los asientos correspondientes en contabilidad, ofreciendo una visión integrada."
  },
  {
    "id": "T2-20",
    "deck": 2,
    "slide": 20,
    "title": "Proceso de instalación de un ERP/CRM",
    "difficulty": "Media-alta",
    "question": "¿Cuál es el orden general del proceso de instalación de un ERP-CRM?",
    "options": [
      "Preparación → soporte → planificación → verificación → implantación.",
      "Planificación → preparación → implantación → verificación → soporte postventa.",
      "Implantación → planificación → soporte → verificación → preparación.",
      "Verificación → planificación → implantación → preparación → soporte."
    ],
    "correct": 1,
    "explanation": "El proceso general incluye planificación, preparación, implantación, verificación y soporte postventa. Cada fase tiene actividades específicas y debe coordinarse con la gestión de cambios, la formación y la seguridad."
  },
  {
    "id": "T2-21",
    "deck": 2,
    "slide": 21,
    "title": "Proceso de instalación: aspectos clave",
    "difficulty": "Media-alta",
    "question": "¿Por qué la formación de usuarios es clave durante la implantación de un ERP-CRM?",
    "options": [
      "Porque la formación sustituye la gestión de cambios y la seguridad.",
      "Porque los usuarios deben poder usar el sistema de forma eficaz y aprovechar sus funciones.",
      "Porque la formación permite eliminar la fase de verificación del proyecto.",
      "Porque los usuarios asumen las tareas de configuración del SGBD."
    ],
    "correct": 1,
    "explanation": "La formación capacita a los usuarios para utilizar el sistema de manera eficaz y aprovechar al máximo sus funciones. No sustituye la gestión de cambios ni la seguridad, y los usuarios no necesitan programar el ERP."
  },
  {
    "id": "T2-22",
    "deck": 2,
    "slide": 22,
    "title": "Proceso de instalación: planificación",
    "difficulty": "Media-alta",
    "question": "¿Qué actividad corresponde a la fase de planificación?",
    "options": [
      "Probar el sistema, resolver problemas y lanzarlo a producción.",
      "Configurar el servidor, la red y las medidas de seguridad.",
      "Definir objetivos, analizar procesos, seleccionar proveedor y planificar.",
      "Migrar datos, configurar módulos y formar a los usuarios."
    ],
    "correct": 2,
    "explanation": "La planificación incluye definir objetivos, analizar los procesos de negocio actuales, seleccionar el proveedor y crear un plan de proyecto con alcance, cronograma, recursos y presupuesto."
  },
  {
    "id": "T2-23",
    "deck": 2,
    "slide": 23,
    "title": "Proceso de instalación: preparación",
    "difficulty": "Media-alta",
    "question": "¿Qué actividad corresponde a la fase de preparación?",
    "options": [
      "Configurar servidores, instalar el SO, configurar la red y la seguridad.",
      "Definir el ROI y seleccionar el proveedor del sistema.",
      "Realizar la migración de datos y formar a los usuarios.",
      "Proporcionar soporte postventa a los usuarios."
    ],
    "correct": 0,
    "explanation": "La preparación incluye configurar los servidores físicos o virtuales, instalar el sistema operativo compatible, configurar la red y aplicar medidas de seguridad a la infraestructura."
  },
  {
    "id": "T2-24",
    "deck": 2,
    "slide": 24,
    "title": "Proceso de instalación: implantación",
    "difficulty": "Media-alta",
    "question": "¿Qué incluye la fase de implantación?",
    "options": [
      "Solo instalar el sistema operativo en los servidores.",
      "Únicamente probar el sistema antes de producción.",
      "Definir los objetivos y el presupuesto del proyecto.",
      "Instalar el paquete, configurar módulos, migrar datos y formar usuarios."
    ],
    "correct": 3,
    "explanation": "La implantación incluye descargar e instalar el paquete, configurar módulos, usuarios, permisos, datos e informes, migrar datos si se cambia de sistema y formar a los usuarios."
  },
  {
    "id": "T2-25",
    "deck": 2,
    "slide": 25,
    "title": "Proceso de instalación: verificación",
    "difficulty": "Media-alta",
    "question": "¿Qué se hace en la fase de verificación?",
    "options": [
      "Probar el sistema, resolver problemas y lanzarlo a producción.",
      "Seleccionar el proveedor y definir el alcance del proyecto.",
      "Configurar la red, los cortafuegos y el acceso remoto.",
      "Definir el presupuesto y el cronograma del proyecto."
    ],
    "correct": 0,
    "explanation": "La verificación consiste en probar el sistema de forma exhaustiva, resolver los problemas detectados y lanzarlo a producción cuando esté validado."
  },
  {
    "id": "T2-26",
    "deck": 2,
    "slide": 26,
    "title": "Proceso de instalación: soporte postventa",
    "difficulty": "Media-alta",
    "question": "¿Qué debe proporcionar el proveedor en la fase de soporte postventa?",
    "options": [
      "La instalación del sistema operativo y la configuración de la red.",
      "La definición de los procesos de negocio y el plan de proyecto.",
      "La facturación y las condiciones de pago del contrato.",
      "Ayuda a los usuarios con cualquier problema que tengan."
    ],
    "correct": 3,
    "explanation": "El proveedor debe proporcionar soporte postventa para ayudar a los usuarios con cualquier problema que surja después de la implantación. No sustituye al equipo interno ni define los procesos de negocio."
  },
  {
    "id": "T2-27",
    "deck": 2,
    "slide": 27,
    "title": "Parámetros de configuración del ERP/CRM",
    "difficulty": "Media-alta",
    "question": "¿Cuál de estos elementos forma parte de la configuración base de un ERP-CRM?",
    "options": [
      "El código fuente del ERP y sus módulos.",
      "La ubicación física de los servidores.",
      "Los parámetros de rendimiento del SGBD y la caché.",
      "Idioma, moneda, zona horaria y formato de fecha."
    ],
    "correct": 3,
    "explanation": "La configuración base incluye la configuración regional (idioma, moneda, zona horaria, formato de fecha, separador decimal), los datos maestros (clientes, proveedores, productos, almacenes, departamentos) y la gestión de usuarios, roles y permisos."
  },
  {
    "id": "T2-28",
    "deck": 2,
    "slide": 28,
    "title": "Parámetros de configuración: recomendaciones",
    "difficulty": "Media-alta",
    "question": "Antes de realizar un cambio de configuración en el ERP-CRM, ¿qué recomienda el tema?",
    "options": [
      "Hacer una copia de seguridad y documentar el cambio.",
      "Aplicarlo directamente en producción para ahorrar tiempo.",
      "Realizarlo el consultor sin informar al equipo interno.",
      "Desactivar las copias de seguridad para agilizar el proceso."
    ],
    "correct": 0,
    "explanation": "El tema recomienda que la configuración la realice personal cualificado, hacer una copia de seguridad antes de cualquier cambio, documentar todos los cambios y formar a los usuarios."
  },
  {
    "id": "T2-29",
    "deck": 2,
    "slide": 29,
    "title": "Actualización del ERP/CRM",
    "difficulty": "Media-alta",
    "question": "¿Qué tipo de actualización corrige problemas detectados que pueden afectar al rendimiento o a la precisión de los datos?",
    "options": [
      "Adaptación normativa.",
      "Corrección de errores.",
      "Mejora de seguridad.",
      "Nueva función."
    ],
    "correct": 1,
    "explanation": "Las actualizaciones de corrección de errores solucionan problemas detectados que pueden afectar al rendimiento o a la precisión de los datos. Las de seguridad protegen contra vulnerabilidades, las de nuevas funciones amplían capacidades y las normativas adaptan el sistema a la legislación."
  },
  {
    "id": "T2-30",
    "deck": 2,
    "slide": 30,
    "title": "Actualización: frecuencia",
    "difficulty": "Media-alta",
    "question": "¿Qué criterio se recomienda para la frecuencia de actualización?",
    "options": [
      "Actualizar todos los días, sin pruebas y sin planificación.",
      "No actualizar nunca para evitar incompatibilidades.",
      "Actualizar solo cuando falle el sistema o haya una incidencia.",
      "Seguir al proveedor, planificar con pruebas y mantener regularidad."
    ],
    "correct": 3,
    "explanation": "La frecuencia depende del proveedor y de las necesidades de la empresa. Se recomienda actualizar de forma regular, con precaución, planificando y probando antes, y siguiendo las recomendaciones del proveedor."
  },
  {
    "id": "T2-31",
    "deck": 2,
    "slide": 31,
    "title": "Actualización: proceso",
    "difficulty": "Media-alta",
    "question": "¿Cuál es el primer paso del proceso de actualización?",
    "options": [
      "Realizar una copia de seguridad del sistema.",
      "Probar la actualización en un entorno de prueba.",
      "Obtener la actualización del proveedor.",
      "Instalar la actualización en producción."
    ],
    "correct": 0,
    "explanation": "El proceso general es: realizar una copia de seguridad, obtener la actualización, instalarla, probarla e implementarla en producción. La copia de seguridad es el primer paso para poder revertir si algo falla."
  },
  {
    "id": "T2-32",
    "deck": 2,
    "slide": 32,
    "title": "Actualización: recomendaciones",
    "difficulty": "Media-alta",
    "question": "¿Por qué se recomienda probar una actualización en un entorno de prueba antes de producción?",
    "options": [
      "Para eliminar la necesidad de documentar la actualización.",
      "Para detectar y solucionar problemas sin afectar al entorno real.",
      "Para reducir el tiempo de la copia de seguridad obligatoria.",
      "Para que los usuarios validen la nueva versión en producción."
    ],
    "correct": 1,
    "explanation": "Probar la actualización en un entorno de prueba permite detectar incompatibilidades o errores antes de aplicarla en producción, reduciendo el riesgo de interrupciones o pérdida de datos."
  },
  {
    "id": "T2-33",
    "deck": 2,
    "slide": 33,
    "title": "Servicios de acceso al ERP/CRM",
    "difficulty": "Media-alta",
    "question": "¿Qué servicio de acceso permite a los desarrolladores integrar el ERP-CRM con otras aplicaciones?",
    "options": [
      "Web.",
      "Móvil.",
      "API.",
      "Escritorio remoto."
    ],
    "correct": 2,
    "explanation": "Las API (interfaces de programación de aplicaciones) permiten a los desarrolladores integrar el ERP-CRM con otras aplicaciones o servicios. Web y móvil son canales de acceso para usuarios."
  },
  {
    "id": "T2-34",
    "deck": 2,
    "slide": 34,
    "title": "Autenticación y autorización",
    "difficulty": "Alta",
    "question": "¿Qué diferencia hay entre RBAC y ABAC?",
    "options": [
      "Son exactamente lo mismo, solo cambia el nombre.",
      "RBAC se basa en roles; ABAC es más granular y usa atributos.",
      "RBAC es más granular que ABAC y usa atributos.",
      "ABAC solo usa contraseñas y nombres de usuario."
    ],
    "correct": 1,
    "explanation": "RBAC (Role Based Access Control) asigna permisos a roles y usuarios. ABAC (Attribute Based Access Control) es más granular y dinámico: combina atributos como identidad, rol, hora del día o ubicación para decidir el acceso."
  },
  {
    "id": "T2-35",
    "deck": 2,
    "slide": 35,
    "title": "Seguridad en los accesos",
    "difficulty": "Media-alta",
    "question": "¿Qué mecanismo permite registrar las actividades de los usuarios para detectar comportamientos sospechosos?",
    "options": [
      "Encriptación de datos.",
      "Cortafuegos perimetral.",
      "Copias de seguridad automáticas.",
      "Registros de auditoría."
    ],
    "correct": 3,
    "explanation": "Los registros de auditoría recogen las actividades de los usuarios y permiten el seguimiento y la detección de actividades sospechosas. Las copias de seguridad protegen los datos, la encriptación los protege y el cortafuegos filtra el tráfico."
  },
  {
    "id": "T2-36",
    "deck": 2,
    "slide": 36,
    "title": "Entornos de desarrollo, pruebas y producción",
    "difficulty": "Media-alta",
    "question": "¿Por qué es importante separar los entornos de desarrollo, pruebas y producción?",
    "options": [
      "Para eliminar la necesidad de pruebas y validaciones.",
      "Para reducir el número de servidores necesarios en producción.",
      "Para aislar cambios, minimizar riesgos y garantizar estabilidad.",
      "Para que los desarrolladores trabajen directamente con datos reales."
    ],
    "correct": 2,
    "explanation": "Separar entornos permite aislar los cambios, probarlos antes de llegar a producción y minimizar el riesgo de afectar la operativa real. Producción debe ser estable y segura, con datos reales y acceso restringido."
  },
  {
    "id": "T2-37",
    "deck": 2,
    "slide": 37,
    "title": "Entorno de desarrollo",
    "difficulty": "Media-alta",
    "question": "¿Qué característica define al entorno de desarrollo?",
    "options": [
      "Entorno de producción estable y monitorizado.",
      "Entorno sin posibilidad de modificar código.",
      "Entorno aislado con datos de prueba y acceso restringido.",
      "Entorno con datos reales y acceso a todos los usuarios."
    ],
    "correct": 2,
    "explanation": "El entorno de desarrollo es un espacio aislado para escribir, modificar y probar código, aplicar personalizaciones y hacer pruebas de concepto sin afectar a producción. Usa datos de prueba o simulados y tiene acceso restringido."
  },
  {
    "id": "T2-38",
    "deck": 2,
    "slide": 38,
    "title": "Entorno de pruebas / preproducción",
    "difficulty": "Alta",
    "question": "¿Qué diferencia hay entre un entorno de pruebas y uno de preproducción (staging)?",
    "options": [
      "El de pruebas usa datos de prueba; el de preproducción usa datos reales.",
      "El de pruebas usa datos reales; el de preproducción usa datos simulados.",
      "Son sinónimos exactos y se usan indistintamente.",
      "El de preproducción no permite validar cambios."
    ],
    "correct": 0,
    "explanation": "El entorno de pruebas (testing) trabaja con datos de prueba; el de preproducción (staging) opera con datos reales, normalmente un clon de producción. Ambos permiten validar cambios antes de desplegarlos, y es habitual tener los dos."
  },
  {
    "id": "T2-39",
    "deck": 2,
    "slide": 39,
    "title": "Entorno de producción",
    "difficulty": "Media-alta",
    "question": "¿Qué característica define al entorno de producción?",
    "options": [
      "Es el entorno real de explotación, con datos reales y acceso restringido.",
      "Es un entorno aislado para experimentar sin riesgo sobre el sistema.",
      "Solo se usa para pruebas de carga y rendimiento del sistema.",
      "No requiere seguridad porque no tiene datos reales de la empresa."
    ],
    "correct": 0,
    "explanation": "El entorno de producción es el entorno real de explotación, donde se desarrolla la operativa. Debe ser estable y seguro, con datos reales, acceso restringido a usuarios autorizados y monitorización constante del rendimiento y la seguridad."
  },
  {
    "id": "T2-40",
    "deck": 2,
    "slide": 40,
    "title": "Entornos de trabajo: recomendaciones",
    "difficulty": "Media-alta",
    "question": "¿Qué recomendación ayuda a controlar el flujo de cambios entre entornos?",
    "options": [
      "Definir límites, controlar versiones y automatizar pruebas.",
      "Permitir cambios directos en producción sin registro.",
      "Compartir las mismas credenciales en todos los entornos.",
      "Desactivar las pruebas automáticas para agilizar los despliegues."
    ],
    "correct": 0,
    "explanation": "El tema recomienda definir límites y procedimientos entre entornos, implementar control de versiones, automatizar pruebas, monitorizar los entornos y formar a los usuarios. Los cambios directos sin registro y las credenciales compartidas aumentan el riesgo."
  }
];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = QUESTIONS;
  }
  root.QUESTIONS_T2 = QUESTIONS;
})(typeof window !== "undefined" ? window : globalThis);
