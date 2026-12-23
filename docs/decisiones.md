# Decisiones

Lo que hubo que decidir al construirla, y por qué quedó así.

## Medicinas

- **Debajo de 1 ml, la dosis va en centésimas; desde 1 ml, en décimas.** Son las marcas de la jeringa de 1 ml y de las más grandes. Menos de 0,05 ml no se puede medir en casa: la app no la da y manda a preguntar.
- **El peso vale 30 días.** Después no calcula y pide pesarla otra vez. Si una alarma cae más allá de ese plazo, lo dice en vez de dar una dosis con un peso viejo.
- **Las alarmas se ponen con 60 días de adelanto.** Android limita cuántas puede tener una app. Dos días antes de que se acaben, un aviso pide abrirla.
- **Suena hasta tres veces,** cada diez minutos, y después queda como un aviso sin contestar.
- **Lo que se queda en la pantalla de bloqueo no suena, pero tampoco es «silencioso»:** a esos avisos, muchos teléfonos los esconden de ahí.
- **Si el teléfono se reinicia de madrugada, la alarma suena igual,** aunque nadie lo haya desbloqueado. Por eso la agenda guarda solo lo que se puede ver bloqueado.

## Emergencias

- **Mordida de culebra: sin hielo.** Una de las fuentes lo recomienda y otra lo prohíbe. Ganó la que evita hacer daño.
- **Golpe de calor:** en perros se sigue a PDSA, con agua por todo el cuerpo y sin toallas encima. En gatos, a AVMA, con paños en cuello, axilas e ingles.
- **Tres minutos de presión en una herida,** según AVMA, antes de mirar.
- **Los conejos no tienen guía de reanimación,** porque todavía no hay una probada. Se llama en altavoz.
- **Chocolate sin saber cuál:** se calcula como negro de 85 %. Los gramos salen de cinco tamaños de referencia, o se escriben.
- **Funciona sin mascotas guardadas.** Basta elegir la especie.

## Papeles y fotos

- **Un certificado que vale 31 días o menos avisa dos días antes;** los demás, treinta.
- **La cámara toma en 3:4,** con la foto anterior encima a media luz, para que la herida quede en el mismo lugar.

## Datos

- **Borrar no borra:** pasa 90 días en la papelera, y lo que se borró junto vuelve junto.
- **Restaurar el mismo respaldo dos veces no duplica nada.** Si algo cambió en dos teléfonos, queda lo último que se escribió.
- **No viajan en el respaldo** el candado, la mascota que estaba abierta ni la fecha de estreno: son de cada teléfono.
- **Cada madrugada guarda una copia adentro** y conserva las últimas siete.

## Cómo está hecho

- **Sin Gradle.** El APK sale de las herramientas del SDK en unos segundos, y el código Java evita lo que obligaría a más.
- **Los textos no van dentro del código.** Una guía se corrige sin tocar ninguna pantalla.
- **Sirve con un navegador interno desde la versión 100.** Lo más antiguo que se probó es la 102. Si el del teléfono es más viejo, la app dice cómo actualizarlo.
- **La versión del navegador es una demostración:** guarda en IndexedDB y sin cifrar.
- **Las guías envejecen.** La app guarda la fecha en que se leyeron las fuentes y al año pide actualizarlas.
