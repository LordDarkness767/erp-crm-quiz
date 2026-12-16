(function (root) {
  "use strict";

  const QUESTIONS = [
  {
    "id": "T1-02",
    "deck": 1,
    "slide": 2,
    "title": "ERP: definición",
    "difficulty": "Media-alta",
    "question": "Una empresa afirma que su nuevo sistema permite consultar en tiempo real el stock, las facturas y las nóminas desde una única plataforma. ¿Qué tipo de sistema describe mejor esta situación?",
    "options": [
      "Un CRM, porque centraliza las relaciones con los clientes.",
      "Un ERP, porque integra distintas áreas en una plataforma centralizada.",
      "Un SGBD, porque almacena todos los datos en una base de datos.",
      "Un WMS, porque controla el inventario del almacén."
    ],
    "correct": 1,
    "explanation": "Un ERP integra áreas como producción, finanzas, RRHH, compras, ventas o inventario en una única plataforma. Un CRM se centra en la relación con el cliente, un SGBD solo gestiona la base de datos y un WMS es un módulo logístico especializado."
  },
  {
    "id": "T1-03",
    "deck": 1,
    "slide": 3,
    "title": "ERP: características principales",
    "difficulty": "Alta",
    "question": "Una empresa quiere implantar primero el módulo de finanzas, después el de producción y más adelante el de recursos humanos, sin sustituir todo el sistema a la vez. ¿Qué característica del ERP hace posible este despliegue por fases?",
    "options": [
      "La automatización de procesos repetitivos.",
      "La modularidad, que organiza el sistema en módulos.",
      "La escalabilidad, que permite crecer en número de usuarios.",
      "La centralización de la base de datos."
    ],
    "correct": 1,
    "explanation": "La modularidad permite desplegar el ERP por fases y activar módulos según las necesidades. La escalabilidad se refiere a la capacidad de crecer, pero no explica por sí sola la implantación gradual."
  },
  {
    "id": "T1-04",
    "deck": 1,
    "slide": 4,
    "title": "ERP: beneficios",
    "difficulty": "Media-alta",
    "question": "¿Qué beneficio del ERP se relaciona directamente con disponer de una base de datos centralizada y compartida por todas las áreas?",
    "options": [
      "La mejora de la coherencia de los datos y las decisiones.",
      "La desaparición de la necesidad de formar a los usuarios.",
      "La eliminación de la resistencia al cambio.",
      "La reducción del coste de las licencias."
    ],
    "correct": 0,
    "explanation": "La base de datos centralizada evita duplicidades e inconsistencias y ofrece una visión global y actualizada del negocio, lo que facilita decisiones mejor informadas. La formación y la resistencia al cambio siguen siendo retos."
  },
  {
    "id": "T1-05",
    "deck": 1,
    "slide": 5,
    "title": "ERP: inconvenientes",
    "difficulty": "Media-alta",
    "question": "Una PYME descarta un ERP porque prevé una inversión inicial alta, un despliegue complejo y varios meses de implantación. ¿Qué inconvenientes del ERP está priorizando?",
    "options": [
      "La obligación de usar software libre y de formar al personal.",
      "La falta de módulos y la escasa escalabilidad del sistema.",
      "La inversión inicial, la complejidad y el tiempo de implantación.",
      "La imposibilidad de integrar un CRM y de usar la nube."
    ],
    "correct": 2,
    "explanation": "El tema identifica como inconvenientes la inversión inicial elevada, la complejidad del despliegue, la resistencia al cambio, el tiempo de implementación y la necesidad de formación. La falta de módulos o la obligación de usar software libre no son propios del ERP."
  },
  {
    "id": "T1-06",
    "deck": 1,
    "slide": 6,
    "title": "ERP: SAP S/4HANA",
    "difficulty": "Alta",
    "question": "Una gran multinacional valora SAP S/4HANA. ¿Qué combinación de ventajas y riesgos refleja mejor lo indicado en el tema?",
    "options": [
      "Ventaja: bajo coste y despliegue rápido. Riesgo: falta de módulos y de soporte.",
      "Ventaja: robustez y amplia funcionalidad. Riesgo: coste, complejidad y plazos largos.",
      "Ventaja: código abierto y comunidad. Riesgo: dependencia exclusiva de PostgreSQL.",
      "Ventaja: gratuidad para PYMES. Riesgo: ausencia de soporte y de escalabilidad."
    ],
    "correct": 1,
    "explanation": "SAP S/4HANA destaca por su robustez, su amplia gama de funcionalidades y el soporte de la comunidad, pero implica un coste elevado, complejidad de configuración y plazos de implantación largos."
  },
  {
    "id": "T1-07",
    "deck": 1,
    "slide": 7,
    "title": "ERP: Microsoft Dynamics 365",
    "difficulty": "Media-alta",
    "question": "¿Qué argumento justifica elegir Microsoft Dynamics 365 en una empresa que ya trabaja con Azure, Power BI y Office 365?",
    "options": [
      "Su integración con el ecosistema Microsoft y su flexibilidad de despliegue.",
      "Su condición de ERP de código abierto y sin coste de licencia.",
      "Su especialización exclusiva en el sector sanitario y financiero.",
      "Su base de datos MongoDB integrada de serie y sin coste."
    ],
    "correct": 0,
    "explanation": "Dynamics 365 combina ERP y CRM, ofrece flexibilidad de implementación y se integra con Azure, Power BI y Office 365. No es de código abierto ni una solución vertical exclusiva."
  },
  {
    "id": "T1-08",
    "deck": 1,
    "slide": 8,
    "title": "ERP: Oracle Fusion Cloud ERP",
    "difficulty": "Media-alta",
    "question": "Una empresa estudia Oracle Fusion Cloud ERP para reducir infraestructura. ¿Qué riesgo debe asumir por su naturaleza cloud?",
    "options": [
      "La imposibilidad de escalar cuando crece la empresa.",
      "La dependencia de internet, los riesgos de seguridad y los costes.",
      "La falta de integración con otras aplicaciones y bases de datos.",
      "La obligación de instalar el ERP en servidores locales."
    ],
    "correct": 1,
    "explanation": "Oracle Fusion Cloud ERP reduce la infraestructura propia y facilita la escalabilidad, pero depende de la conexión a internet y del proveedor, plantea riesgos de seguridad y privacidad y genera costes de suscripción continua."
  },
  {
    "id": "T1-09",
    "deck": 1,
    "slide": 9,
    "title": "ERP: Odoo",
    "difficulty": "Media-alta",
    "question": "Una PYME con presupuesto ajustado quiere un ERP modular, de código abierto y con una gran comunidad, aunque asume que algunas personalizaciones requerirán desarrollo. ¿Qué solución encaja mejor?",
    "options": [
      "Odoo.",
      "Microsoft Dynamics 365.",
      "SAP S/4HANA.",
      "Oracle Fusion Cloud ERP."
    ],
    "correct": 0,
    "explanation": "Odoo es un ERP de código abierto, versátil y modular, con costes de implantación más bajos y una comunidad amplia. Puede requerir desarrollo para personalizaciones y su soporte puede depender de la comunidad o de terceros."
  },
  {
    "id": "T1-10",
    "deck": 1,
    "slide": 10,
    "title": "ERP: otras soluciones destacadas",
    "difficulty": "Media-alta",
    "question": "¿Cuál de las siguientes soluciones se presenta en el tema como un ERP destacado, y no como un CRM?",
    "options": [
      "HubSpot.",
      "Zoho CRM.",
      "Sage X3.",
      "Salesforce."
    ],
    "correct": 2,
    "explanation": "El tema cita Sage X3, SAP Business One, Infor, NetSuite y Epicor como otras soluciones ERP. Salesforce, HubSpot y Zoho CRM son soluciones CRM."
  },
  {
    "id": "T1-11",
    "deck": 1,
    "slide": 11,
    "title": "ERP: resumen",
    "difficulty": "Media-alta",
    "question": "¿Qué balance final del ERP se desprende del tema?",
    "options": [
      "Solo aporta ventajas a las grandes corporaciones, que disponen de más recursos técnicos y humanos.",
      "Su éxito depende únicamente de la tecnología elegida, no de la formación ni de la gestión del cambio.",
      "Los beneficios a largo plazo suelen superar los costes, pero la inversión y la resistencia al cambio pueden frenar la implantación.",
      "Los beneficios son inmediatos y el coste inicial es bajo, por lo que la implantación apenas presenta riesgos."
    ],
    "correct": 2,
    "explanation": "El resumen destaca que el ERP puede transformar la gestión y que los beneficios a largo plazo suelen superar los costes, pero advierte de que las grandes inversiones en tiempo y dinero y la resistencia de los empleados pueden tumbar la implantación."
  },
  {
    "id": "T1-12",
    "deck": 1,
    "slide": 12,
    "title": "CRM: definición",
    "difficulty": "Media-alta",
    "question": "¿Qué diferencia principal existe entre un CRM y un ERP según el enfoque del tema?",
    "options": [
      "El CRM gestiona la producción y el ERP las relaciones con clientes.",
      "El CRM sustituye al ERP cuando la empresa tiene muchos clientes.",
      "El CRM solo almacena datos y el ERP solo los analiza.",
      "El CRM gestiona relaciones con clientes; el ERP integra procesos internos."
    ],
    "correct": 3,
    "explanation": "El CRM gestiona interacciones con clientes actuales y potenciales a lo largo de su ciclo de vida. El ERP integra procesos internos como producción, finanzas, compras o inventario. Son complementarios."
  },
  {
    "id": "T1-13",
    "deck": 1,
    "slide": 13,
    "title": "CRM: características principales (I)",
    "difficulty": "Media-alta",
    "question": "Una comercial registra cada llamada, reunión y correo con un cliente, y consulta el estado de sus oportunidades de venta. ¿Qué dos características del CRM está utilizando?",
    "options": [
      "Gestión de nóminas y control de inventario.",
      "Automatización de marketing y gestión de proyectos.",
      "Relaciones multicanal y movilidad.",
      "Gestión de contactos y trazabilidad de ventas."
    ],
    "correct": 3,
    "explanation": "La gestión de contactos centraliza clientes y clientes potenciales, y la trazabilidad de ventas registra interacciones y transacciones para seguir oportunidades y detectar obstáculos."
  },
  {
    "id": "T1-14",
    "deck": 1,
    "slide": 14,
    "title": "CRM: características principales (II)",
    "difficulty": "Media-alta",
    "question": "Un cliente contacta por chat, luego por teléfono y después por redes sociales. El equipo comercial ve todo el historial unificado. ¿Qué característica del CRM lo permite?",
    "options": [
      "La colaboración interdepartamental.",
      "La gestión de postventa mediante tickets.",
      "Las relaciones multicanal.",
      "La analítica de informes."
    ],
    "correct": 2,
    "explanation": "Las relaciones multicanal permiten gestionar las interacciones por correo, teléfono, redes sociales o chat y ofrecer una experiencia integrada independientemente del canal."
  },
  {
    "id": "T1-15",
    "deck": 1,
    "slide": 15,
    "title": "CRM: beneficios",
    "difficulty": "Media-alta",
    "question": "¿Qué beneficio del CRM se ve directamente reforzado por una atención personalizada y un buen seguimiento postventa?",
    "options": [
      "La fidelización del cliente y el aumento de ventas.",
      "La sustitución completa del ERP y del resto de sistemas.",
      "La reducción de la base de datos de clientes.",
      "La eliminación de las campañas de marketing."
    ],
    "correct": 0,
    "explanation": "Una atención personalizada y un servicio postventa eficiente aumentan la satisfacción y la fidelidad, lo que favorece nuevas ventas. El CRM no elimina el marketing ni sustituye al ERP."
  },
  {
    "id": "T1-16",
    "deck": 1,
    "slide": 16,
    "title": "CRM: Salesforce",
    "difficulty": "Media-alta",
    "question": "¿Qué característica de Salesforce se destaca en el tema?",
    "options": [
      "Ser un ERP on-premise sin módulos de CRM ni movilidad.",
      "Ser un CRM de código abierto basado en SugarCRM y sin coste.",
      "Ofrecer una plataforma cloud personalizable, con IA y movilidad.",
      "Ser gratuito, sin opciones de escalabilidad ni soporte."
    ],
    "correct": 2,
    "explanation": "Salesforce es un CRM líder en la nube con alta personalización, amplias integraciones, análisis e inteligencia artificial y una aplicación móvil robusta. SuiteCRM es el CRM de código abierto basado en SugarCRM."
  },
  {
    "id": "T1-17",
    "deck": 1,
    "slide": 17,
    "title": "CRM: HubSpot CRM",
    "difficulty": "Media-alta",
    "question": "Una pequeña empresa quiere empezar sin coste, con una interfaz sencilla y automatización de marketing nativa. ¿Qué CRM del tema se ajusta mejor?",
    "options": [
      "SuiteCRM.",
      "SAP S/4HANA.",
      "HubSpot CRM.",
      "Oracle Fusion Cloud ERP."
    ],
    "correct": 2,
    "explanation": "HubSpot CRM ofrece una versión gratuita con funcionalidades básicas, es fácil de usar y se integra de forma nativa con las herramientas de marketing de HubSpot. Es popular entre PYMES."
  },
  {
    "id": "T1-18",
    "deck": 1,
    "slide": 18,
    "title": "CRM: Zoho CRM",
    "difficulty": "Media-alta",
    "question": "¿Qué argumento comercial se asocia a Zoho CRM en el tema?",
    "options": [
      "Código abierto, sin coste y con soporte exclusivo de la comunidad.",
      "Precios competitivos, integración con Zoho y funciones avanzadas.",
      "Precios altos, poca integración y funciones limitadas para PYMES.",
      "Diseño exclusivo para multinacionales y ausencia de aplicación móvil."
    ],
    "correct": 1,
    "explanation": "Zoho CRM destaca por sus planes competitivos, su integración con otras aplicaciones Zoho y de terceros, sus funciones de automatización de ventas y analítica, y su aplicación móvil."
  },
  {
    "id": "T1-19",
    "deck": 1,
    "slide": 19,
    "title": "CRM: SuiteCRM",
    "difficulty": "Media-alta",
    "question": "¿Qué dos señas de identidad definen a SuiteCRM?",
    "options": [
      "ERP de código abierto especializado en producción y logística.",
      "Base de datos en memoria para CRM, sin módulos de gestión.",
      "CRM propietario y cerrado, basado en SAP y sin personalización.",
      "CRM de código abierto basado en SugarCRM, con ventas y marketing."
    ],
    "correct": 3,
    "explanation": "SuiteCRM es una de las soluciones CRM de código abierto más populares, basada en SugarCRM. Cubre automatización de ventas, marketing, atención al cliente, analítica e informes y personalización."
  },
  {
    "id": "T1-20",
    "deck": 1,
    "slide": 20,
    "title": "CRM: otras soluciones destacadas",
    "difficulty": "Media-alta",
    "question": "¿Cuál de las siguientes soluciones se menciona en el tema como CRM destacado, y no como ERP ni como SGBD?",
    "options": [
      "Odoo.",
      "Sage X3.",
      "Pipedrive.",
      "PostgreSQL."
    ],
    "correct": 2,
    "explanation": "El tema cita Microsoft Dynamics 365, SAP CRM, Freshworks, Pipedrive y SugarCRM como otras soluciones CRM. Odoo y Sage X3 son ERP, y PostgreSQL es un SGBD."
  },
  {
    "id": "T1-21",
    "deck": 1,
    "slide": 21,
    "title": "CRM: resumen",
    "difficulty": "Media-alta",
    "question": "¿Qué afirmación resume mejor el valor de un CRM?",
    "options": [
      "Es una herramienta clave para gestionar clientes y mejorar ventas y eficiencia.",
      "Es un sistema que solo sirve para enviar correos masivos y gestionar campañas.",
      "Sustituye al ERP en la gestión de inventarios y de la producción.",
      "Solo es útil para empresas con más de 1.000 empleados y grandes presupuestos."
    ],
    "correct": 0,
    "explanation": "El CRM proporciona una plataforma integrada para gestionar contactos, ventas, marketing, postventa, análisis y relaciones multicanal, mejorando la satisfacción y la eficiencia."
  },
  {
    "id": "T1-22",
    "deck": 1,
    "slide": 22,
    "title": "ERP/CRM: criterios de selección",
    "difficulty": "Alta",
    "question": "Al evaluar un ERP/CRM, ¿cuál de estos criterios pertenece a las necesidades tecnológicas y no a las empresariales?",
    "options": [
      "Estimación del ROI y coste total de propiedad.",
      "Compatibilidad tecnológica e integración con APIs y conectores.",
      "Tiempo de implantación y riesgos del proyecto.",
      "Funcionalidades necesarias y escalabilidad del sistema."
    ],
    "correct": 1,
    "explanation": "El tema separa necesidades empresariales (funcionalidades, escalabilidad, personalización, TCO, costes recurrentes, ROI, tiempos y riesgos, cumplimiento) y tecnológicas (compatibilidad, APIs y conectores, interfaz, formación y soporte, seguridad, experiencia del proveedor, actualizaciones, innovación y obsolescencia)."
  },
  {
    "id": "T1-23",
    "deck": 1,
    "slide": 23,
    "title": "ERP/CRM: resumen",
    "difficulty": "Media-alta",
    "question": "¿Cómo se complementan ERP y CRM?",
    "options": [
      "El CRM sustituye al ERP cuando la empresa crece.",
      "El ERP gestiona clientes y el CRM la producción interna.",
      "El ERP integra procesos internos y el CRM las relaciones con clientes.",
      "Son sistemas idénticos que no pueden integrarse entre sí."
    ],
    "correct": 2,
    "explanation": "El ERP integra y automatiza procesos internos como producción, contabilidad o inventarios. El CRM se centra en captación, fidelización y postventa. Su integración permite una visión completa de operaciones y clientes."
  },
  {
    "id": "T1-24",
    "deck": 1,
    "slide": 24,
    "title": "Tipos de ERP-CRM según adaptabilidad",
    "difficulty": "Media-alta",
    "question": "Una empresa del sector sanitario necesita un ERP con procesos específicos del sector y quiere minimizar personalizaciones. ¿Qué tipo de sistema es más adecuado?",
    "options": [
      "Un ERP vertical especializado en el sector salud.",
      "Un ERP horizontal con personalizaciones a medida para cada proceso.",
      "Un CRM vertical sanitario sin módulos de contabilidad.",
      "Un ERP horizontal generalista como SAP Business One."
    ],
    "correct": 0,
    "explanation": "Los sistemas verticales se crean para sectores específicos y ofrecen funciones adaptadas que reducen la necesidad de personalizaciones extensas, aunque suelen ser más caros. Los horizontales son más generales y versátiles."
  },
  {
    "id": "T1-25",
    "deck": 1,
    "slide": 25,
    "title": "Tipos de ERP-CRM según distribución",
    "difficulty": "Alta",
    "question": "¿Qué trade-off describe mejor la elección entre on-premise y cloud?",
    "options": [
      "Cloud: sin costes recurrentes, pero con menos escalabilidad y disponibilidad.",
      "On-premise: más control y personalización, pero más infraestructura y mantenimiento.",
      "On-premise: más barato y escalable, pero dependiente de internet y del proveedor.",
      "Cloud: más control y personalización, pero con servidores locales y mantenimiento."
    ],
    "correct": 1,
    "explanation": "On-premise se instala en servidores propios, con mayor control y personalización pero más costes de infraestructura y mantenimiento. Cloud se aloja en el proveedor, reduce la infraestructura interna y suele funcionar por suscripción, pero depende de internet y del proveedor."
  },
  {
    "id": "T1-26",
    "deck": 1,
    "slide": 26,
    "title": "Tipos de licencias",
    "difficulty": "Media-alta",
    "question": "¿Qué modelo de licencia se basa en una suscripción periódica a software alojado en la nube, con actualizaciones y mantenimiento gestionados por el proveedor?",
    "options": [
      "Licencia perpetua.",
      "Licencia de código abierto.",
      "Licencia SaaS.",
      "Licencia freemium."
    ],
    "correct": 2,
    "explanation": "SaaS (Software as a Service) se basa en una cuota mensual o anual por acceder a software alojado en la nube. El proveedor gestiona la infraestructura, las actualizaciones y el mantenimiento."
  },
  {
    "id": "T1-27",
    "deck": 1,
    "slide": 27,
    "title": "Licencias propietarias",
    "difficulty": "Media-alta",
    "question": "¿Qué desventaja es característica de una licencia propietaria?",
    "options": [
      "Las limitaciones para acceder al código y personalizarlo.",
      "La imposibilidad de usar el software en la nube.",
      "La obligación de publicar el código fuente.",
      "La falta de soporte técnico y actualizaciones."
    ],
    "correct": 0,
    "explanation": "Las licencias propietarias no permiten acceder al código fuente y las modificaciones suelen estar limitadas por el proveedor, a menudo con coste adicional. Normalmente incluyen soporte y actualizaciones."
  },
  {
    "id": "T1-28",
    "deck": 1,
    "slide": 28,
    "title": "Licencias de código abierto",
    "difficulty": "Media-alta",
    "question": "Una empresa quiere adaptar el código de su ERP y redistribuirlo. ¿Qué licencia lo permite?",
    "options": [
      "Licencia propietaria.",
      "Licencia SaaS.",
      "Licencia perpetua.",
      "Licencia de código abierto."
    ],
    "correct": 3,
    "explanation": "Las licencias de código abierto permiten acceder, modificar y redistribuir el código fuente, lo que facilita la personalización. Las propietarias no permiten el acceso al código y las SaaS o perpetuas no implican por sí mismas derechos de redistribución."
  },
  {
    "id": "T1-29",
    "deck": 1,
    "slide": 29,
    "title": "Licencias SaaS",
    "difficulty": "Alta",
    "question": "¿Qué característica diferencia principalmente una licencia SaaS de una licencia perpetua?",
    "options": [
      "La SaaS es una suscripción en la nube; la perpetua es un pago único.",
      "La SaaS no permite escalar usuarios; la perpetua sí lo permite.",
      "La SaaS exige instalar el software en servidores propios.",
      "La SaaS se paga una vez; la perpetua se paga mensualmente."
    ],
    "correct": 0,
    "explanation": "SaaS se basa en suscripción y el software se aloja en la nube del proveedor. La licencia perpetua implica un pago único por el derecho de uso indefinido, aunque el mantenimiento y el soporte suelen renovarse aparte."
  },
  {
    "id": "T1-30",
    "deck": 1,
    "slide": 30,
    "title": "Licencias freemium",
    "difficulty": "Media-alta",
    "question": "¿Qué modelo ofrece una versión básica gratuita y cobra por funcionalidades avanzadas o servicios adicionales?",
    "options": [
      "SaaS pura.",
      "Perpetua.",
      "Propietaria.",
      "Freemium."
    ],
    "correct": 3,
    "explanation": "Freemium combina una versión gratuita con funcionalidades limitadas y opciones de pago para desbloquear funciones avanzadas. Es habitual en CRM para PYMES y startups."
  },
  {
    "id": "T1-31",
    "deck": 1,
    "slide": 31,
    "title": "Licencias perpetuas",
    "difficulty": "Media-alta",
    "question": "¿Qué implica una licencia perpetua?",
    "options": [
      "Pagar una cuota mensual indefinidamente y sin pago inicial.",
      "Un pago único por uso indefinido, con mantenimiento y soporte aparte.",
      "Usar el software solo durante un año, renovable cada ejercicio.",
      "Acceder al código fuente sin restricciones y redistribuirlo."
    ],
    "correct": 1,
    "explanation": "La licencia perpetua supone un pago único por el derecho de uso indefinido. El mantenimiento y el soporte suelen ser opcionales y renovables anualmente, y no implican acceso al código fuente."
  },
  {
    "id": "T1-32",
    "deck": 1,
    "slide": 32,
    "title": "SGBD para ERP/CRM",
    "difficulty": "Media-alta",
    "question": "¿Por qué un ERP/CRM necesita un SGBD robusto y fiable?",
    "options": [
      "Porque gestiona grandes volúmenes de datos y transacciones críticas.",
      "Porque sustituye la lógica de negocio y las reglas del ERP.",
      "Porque elimina la necesidad de copias de seguridad y auditoría.",
      "Porque solo puede usar bases de datos NoSQL y en memoria."
    ],
    "correct": 0,
    "explanation": "Los ERP-CRM manejan grandes volúmenes de datos y transacciones. Un SGBD robusto y fiable garantiza eficiencia, integridad y disponibilidad. No sustituye la lógica de negocio ni elimina las copias de seguridad."
  },
  {
    "id": "T1-33",
    "deck": 1,
    "slide": 33,
    "title": "SGBD SQL: Oracle DB",
    "difficulty": "Media-alta",
    "question": "¿Qué SGBD SQL se presenta en el tema como uno de los más avanzados y utilizados a nivel empresarial, conocido por su escalabilidad, seguridad y robustez?",
    "options": [
      "MongoDB.",
      "MySQL.",
      "PostgreSQL.",
      "Oracle DB."
    ],
    "correct": 3,
    "explanation": "Oracle DB se presenta como uno de los SGBD más avanzados y utilizados a nivel empresarial, con alta disponibilidad, rendimiento, seguridad avanzada e integración. MongoDB es NoSQL."
  },
  {
    "id": "T1-34",
    "deck": 1,
    "slide": 34,
    "title": "SGBD SQL: MySQL",
    "difficulty": "Media-alta",
    "question": "¿Qué afirmación sobre MySQL es correcta según el tema?",
    "options": [
      "Es un SGBD propietario y exclusivo de Microsoft.",
      "Es un SGBD de código abierto muy usado en web y empresa.",
      "Es una base de datos NoSQL orientada a documentos JSON.",
      "No se puede usar en aplicaciones empresariales grandes."
    ],
    "correct": 1,
    "explanation": "MySQL es un SGBD de código abierto ampliamente utilizado en aplicaciones web y empresariales, conocido por su facilidad de uso, flexibilidad y coste efectivo. Actualmente es propiedad de Oracle."
  },
  {
    "id": "T1-35",
    "deck": 1,
    "slide": 35,
    "title": "SGBD SQL: Microsoft SQL Server",
    "difficulty": "Media-alta",
    "question": "¿Qué ventaja diferencial se asocia a Microsoft SQL Server en el tema?",
    "options": [
      "No ofrecer funciones de seguridad ni de alta disponibilidad.",
      "Su integración con otros productos Microsoft, como Dynamics 365.",
      "Ser el único SGBD de código abierto y gratuito del mercado.",
      "Estar diseñado exclusivamente para MongoDB y Redis."
    ],
    "correct": 1,
    "explanation": "SQL Server es un SGBD propietario que destaca por su integración con el ecosistema Microsoft, especialmente con Dynamics 365, además de sus funciones empresariales y de seguridad."
  },
  {
    "id": "T1-36",
    "deck": 1,
    "slide": 36,
    "title": "SGBD SQL: PostgreSQL",
    "difficulty": "Media-alta",
    "question": "¿Qué SGBD destaca por su robustez, extensibilidad y soporte de estándares SQL avanzados, y es el habitual en Odoo?",
    "options": [
      "Redis.",
      "MySQL.",
      "Oracle DB.",
      "PostgreSQL."
    ],
    "correct": 3,
    "explanation": "PostgreSQL es un SGBD de código abierto conocido por su robustez, extensibilidad y soporte de estándares SQL avanzados. El tema indica que Odoo utiliza PostgreSQL."
  },
  {
    "id": "T1-37",
    "deck": 1,
    "slide": 37,
    "title": "SGBD NoSQL: MongoDB",
    "difficulty": "Media-alta",
    "question": "Una startup necesita almacenar documentos con estructura variable en formato JSON y escalar horizontalmente. ¿Qué SGBD del tema encaja mejor?",
    "options": [
      "MySQL.",
      "PostgreSQL.",
      "MongoDB.",
      "Oracle DB."
    ],
    "correct": 2,
    "explanation": "MongoDB es una base de datos NoSQL de código abierto que almacena documentos en formato JSON, con gran flexibilidad y escalabilidad horizontal. Los otros son SGBD SQL."
  },
  {
    "id": "T1-38",
    "deck": 1,
    "slide": 38,
    "title": "SGBD NoSQL: Apache Cassandra",
    "difficulty": "Media-alta",
    "question": "Una plataforma de IoT debe gestionar grandes volúmenes de datos distribuidos entre muchos servidores y mantener alta disponibilidad. ¿Qué SGBD NoSQL es más adecuado?",
    "options": [
      "MySQL.",
      "Cassandra.",
      "Redis.",
      "SQL Server."
    ],
    "correct": 1,
    "explanation": "Cassandra es una base de datos NoSQL distribuida y escalable, diseñada para gestionar grandes volúmenes de datos a través de muchos servidores con alta disponibilidad. Redis es clave-valor en memoria; SQL Server y MySQL son relacionales."
  },
  {
    "id": "T1-39",
    "deck": 1,
    "slide": 39,
    "title": "SGBD NoSQL: Redis",
    "difficulty": "Media-alta",
    "question": "¿Qué uso encaja mejor con Redis?",
    "options": [
      "Sistema operativo para servidores ERP.",
      "Almacenamiento de documentos JSON con esquema flexible.",
      "Caché y almacén de clave-valor en memoria con baja latencia.",
      "Base de datos relacional para transacciones complejas."
    ],
    "correct": 2,
    "explanation": "Redis es una base de datos NoSQL en memoria que se usa como almacén de clave-valor con alto rendimiento y baja latencia, por ejemplo para caché. Tiene persistencia opcional."
  },
  {
    "id": "T1-40",
    "deck": 1,
    "slide": 40,
    "title": "Elección del SGBD para ERP/CRM",
    "difficulty": "Alta",
    "question": "¿Qué emparejamiento entre ERP y SGBD es correcto según el tema?",
    "options": [
      "Odoo – PostgreSQL.",
      "SAP S/4HANA – MongoDB exclusivamente.",
      "Microsoft Dynamics 365 – Oracle DB exclusivamente.",
      "Salesforce CRM – Redis exclusivamente."
    ],
    "correct": 0,
    "explanation": "El tema indica que Odoo usa PostgreSQL; SAP S/4HANA puede usar Oracle DB, SQL Server, IBM DB2 y SAP HANA; Dynamics 365 usa SQL Server; Salesforce CRM usa Oracle DB y SQL Server."
  },
  {
    "id": "T1-41",
    "deck": 1,
    "slide": 41,
    "title": "Instalación y configuración del sistema informático",
    "difficulty": "Media-alta",
    "question": "¿Cuál es el orden correcto de las fases generales para desplegar un ERP-CRM?",
    "options": [
      "Instalar el SGBD → preparar el servidor → documentación → configurar la red → instalar el SO.",
      "Configurar la red → documentación → instalar el SO → preparar el servidor → SGBD.",
      "Instalar el SO → documentación → pruebas → preparar el servidor → SGBD.",
      "Preparar el servidor → instalar el SO → configurar red y seguridad → instalar el SGBD → pruebas y documentación."
    ],
    "correct": 3,
    "explanation": "El tema establece cinco pasos: preparación del servidor, instalación del sistema operativo compatible, configuración de la red y la seguridad, instalación y configuración del SGBD, y pruebas finales y documentación."
  },
  {
    "id": "T1-42",
    "deck": 1,
    "slide": 42,
    "title": "Instalación y configuración (I)",
    "difficulty": "Media-alta",
    "question": "Una empresa grande necesita alta estabilidad y rendimiento para su ERP. ¿Qué elección de servidor y almacenamiento es más coherente con el tema?",
    "options": [
      "Servidor físico con CPU multinúcleo, 64 GB de RAM y SSD en RAID.",
      "Servidor virtual con 16 GB de RAM y discos HDD.",
      "Servidor físico sin RAID y con discos magnéticos.",
      "Servidor virtual con discos HDD, 8 GB de RAM y sin RAID."
    ],
    "correct": 0,
    "explanation": "Para empresas grandes se recomiendan servidores físicos con CPU multinúcleo, RAM suficiente (hasta 64 GB o más) y discos SSD, a ser posible en RAID para mayor seguridad. Los servidores virtuales son más adecuados para PYMES o entornos de prueba."
  },
  {
    "id": "T1-43",
    "deck": 1,
    "slide": 43,
    "title": "Instalación y configuración (II)",
    "difficulty": "Media-alta",
    "question": "¿Qué sistema operativo se recomienda típicamente para un ERP de código abierto como Odoo que requiere rendimiento, seguridad y estabilidad?",
    "options": [
      "macOS Server.",
      "Un sistema operativo de escritorio sin actualizaciones.",
      "Windows Server exclusivamente.",
      "Linux (Ubuntu, CentOS, RedHat)."
    ],
    "correct": 3,
    "explanation": "El tema indica que Linux (Ubuntu, CentOS, RedHat) es ideal para entornos que necesitan rendimiento, seguridad y estabilidad, y suele utilizarse con ERP de código abierto como Odoo. Windows Server es más habitual con aplicaciones Microsoft."
  },
  {
    "id": "T1-44",
    "deck": 1,
    "slide": 44,
    "title": "Instalación y configuración (III)",
    "difficulty": "Media-alta",
    "question": "¿Qué medida de seguridad de red es más adecuada al configurar el servidor de un ERP-CRM?",
    "options": [
      "Usar direcciones IP dinámicas para todos los servidores.",
      "Abrir todos los puertos para facilitar el acceso.",
      "Configurar el cortafuegos para permitir solo el tráfico necesario.",
      "Desactivar la auditoría para mejorar el rendimiento."
    ],
    "correct": 2,
    "explanation": "El tema recomienda configurar reglas de cortafuegos para permitir solo el tráfico necesario, bloquear puertos no utilizados, usar IP estáticas, configurar DNS y enrutamiento, y mantener auditoría y actualizaciones."
  },
  {
    "id": "T1-45",
    "deck": 1,
    "slide": 45,
    "title": "Instalación y configuración (IV)",
    "difficulty": "Media-alta",
    "question": "¿Qué tarea forma parte de la configuración inicial de un SGBD para un ERP-CRM?",
    "options": [
      "Definir los objetivos del proyecto y seleccionar el proveedor.",
      "Instalar el sistema operativo y configurar la red perimetral.",
      "Realizar las pruebas de penetración y la auditoría de código.",
      "Crear usuarios, permisos y configurar tablas, índices y copias."
    ],
    "correct": 3,
    "explanation": "La configuración inicial del SGBD incluye crear usuarios, asignar permisos, ajustar parámetros (caché, límites de conexión, tablas, índices), configurar copias de seguridad automáticas y garantizar la seguridad y el cifrado."
  },
  {
    "id": "T1-46",
    "deck": 1,
    "slide": 46,
    "title": "Instalación y configuración (V)",
    "difficulty": "Media-alta",
    "question": "¿Qué prueba permite evaluar si el sistema soporta el volumen de datos y conexiones esperado?",
    "options": [
      "Una prueba de penetración.",
      "Una prueba de carga.",
      "Una prueba de regresión visual.",
      "Una auditoría de código fuente."
    ],
    "correct": 1,
    "explanation": "Las pruebas de rendimiento incluyen pruebas de carga para verificar que el sistema puede gestionar el volumen de datos y conexiones esperado. Las pruebas de penetración evalúan la seguridad."
  },
  {
    "id": "T1-47",
    "deck": 1,
    "slide": 47,
    "title": "Verificación de la instalación",
    "difficulty": "Media-alta",
    "question": "En la verificación de la instalación, ¿qué se revisa en la comprobación del SGBD?",
    "options": [
      "La configuración del cortafuegos y el acceso remoto SSH.",
      "El diseño de la interfaz gráfica y los informes predefinidos.",
      "Logs, bases de datos, roles, caché, conexiones y cifrado.",
      "La velocidad de la CPU y la memoria RAM del servidor web."
    ],
    "correct": 2,
    "explanation": "La verificación del SGBD incluye revisar logs y eventos, la creación de bases de datos, usuarios, roles y permisos, la configuración de rendimiento y seguridad, las conexiones local y remota y su cifrado, y pruebas de carga."
  },
  {
    "id": "T1-48",
    "deck": 1,
    "slide": 48,
    "title": "Documentación",
    "difficulty": "Media-alta",
    "question": "¿Qué documento es especialmente útil para que un administrador pueda replicar la instalación y resolver incidencias?",
    "options": [
      "Un informe comercial con el análisis de retorno de inversión (ROI).",
      "Un manual de usuario con capturas y preguntas frecuentes.",
      "La documentación técnica con pasos, logs, configuración y optimizaciones.",
      "Un plan de proyecto con el cronograma y el presupuesto."
    ],
    "correct": 2,
    "explanation": "La documentación técnica detallada recoge la instalación del SO y del SGBD paso a paso, logs, configuración, seguridad y optimizaciones. El manual de usuario se orienta a las operaciones frecuentes, no a replicar la instalación."
  }
];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = QUESTIONS;
  }
  root.QUESTIONS_T1 = QUESTIONS;
})(typeof window !== "undefined" ? window : globalThis);
