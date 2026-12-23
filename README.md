# JJ Mascotas

[![Pruebas](https://github.com/jjsoftwarecreations/jj-mascotas/actions/workflows/pruebas.yml/badge.svg)](https://github.com/jjsoftwarecreations/jj-mascotas/actions/workflows/pruebas.yml)

App de Android con el carné, las medicinas y las fotos de tus mascotas, y una guía de qué hacer si algo les pasa. Funciona sin cuentas y sin internet, y todo queda cifrado en el teléfono.

**Pet records, medicine alarms, wound follow-up and step-by-step first aid for dogs, cats and rabbits. Offline and encrypted.** [More in English](#in-english)

### [▶ Probarla ahora · Live demo](https://jjsoftwarecreations.github.io/jj-mascotas/)

![Demostración: una persona marca la medicina de Luna, compara las fotos de su herida, calcula cuánto chocolate comió y sigue una guía paso a paso](docs/demo.gif)

> **Las guías todavía no las revisa un veterinario.** Salen de 48 fuentes publicadas y cada paso dice de cuáles, pero esto es una muestra de trabajo: en una emergencia de verdad, llama al tuyo. Por eso aquí no hay un APK para descargar.

Luna, Copo y Milo son inventados, igual que sus veterinarios y sus teléfonos.

## Qué hace

- **Un botón rojo en todas las pantallas.** Tres toques hasta el primer paso: quién, qué le pasó y qué hacer. Son 31 guías para perros, gatos, conejos y otras especies, con dibujos, cronómetro y ritmo para la reanimación.
- **Los pasos cambian con cada mascota.** Con su peso calcula si el chocolate que comió ya es una emergencia; por su especie sabe que a un conejo no se le puede hacer vomitar.
- **Medicinas con alarma.** El veterinario receta los miligramos por kilo y la app hace la cuenta y la dibuja en una jeringa. Suena como un despertador, aunque el teléfono esté bloqueado o recién encendido.
- **Heridas día por día.** Cada foto se toma con la anterior encima para que quede igual, y se comparan deslizando el dedo.
- **Carné, certificados y visitas** con fotos o PDF. Avisa antes de que venzan.
- **Recuerdos, peso con su gráfica y nueve cursos** de cinco minutos.
- **WhatsApp con el mensaje escrito:** quién es, cuánto pesa, qué pasó y qué toma.
- **Un respaldo cifrado** que se guarda donde quieras y se abre en otro teléfono.

![Cinco pantallas: el día de Luna, la guía de una mordida, la dosis en la jeringa, la herida comparada y un curso](docs/pantallas.png)

## Cómo está hecho

JavaScript sin framework dentro de una envoltura de Android en Java. Son unos 870 KB en total, y no pide permiso de internet.

```
src/contenido/      las guías y los cursos: texto, dibujo y fuentes de cada paso, sin código
src/reglas/         las cuentas: dosis, chocolate, vencimientos, heridas
src/consultas.js    lo que las pantallas preguntan a los datos
src/pantallas/      una función por pantalla, que devuelve HTML ya escapado
nucleo/             lo que comparte con su hermana JJ Salud
  js/guias.js         recorre una guía y comprueba que no tenga callejones sin salida
  js/base.js          tablas, transacciones, papelera e historial de cambios
  js/respaldo.js      el archivo cifrado para cambiar de teléfono
  js/escaner.js       endereza la foto de un documento
  android/            alarmas, cifrado, cámara y huella
```

Las decisiones que sostienen el resto:

- **Cada guía es un grafo.** Antes de publicar, un programa recorre los 102 caminos y exige que todos terminen en una de cuatro salidas: ve ahora, llama ahora, ve hoy, o cuida y vigila.
- **La app nunca elige una dosis.** Solo multiplica lo que recetó el veterinario, en números enteros. Si falta el peso, está viejo o la receta terminó, no calcula y dice por qué.
- **Ninguna cuenta tranquiliza.** La del chocolate puede decir «ve ahora» o «llama ahora», nunca que no pasa nada.
- **Lo guardado va cifrado archivo por archivo** con AES-256-GCM y una llave que vive en el chip del teléfono.

Las demás están en [docs/decisiones.md](docs/decisiones.md).

## Usarlo en tu equipo

Necesitas Node 22 o superior, y Google Chrome para las pruebas.

```bash
npm ci
npm run sitio           # la demostración, en dist/
npm test                # 90 pruebas
npm run lint
npm run guias           # las guías en PDF, para que las revise un veterinario
npm run apk             # el APK: pide Java 17 y el SDK de Android
npm run prueba:android  # la parte de Android, sin teléfono
```

## Pruebas

- **De las reglas:** dosis redondeadas a la marca de la jeringa, vencimientos en años bisiestos, tomas que cruzan la medianoche y datos imposibles que la base tiene que rechazar.
- **Del contenido:** cada paso con su fuente, su dibujo y una salida. A un conejo nunca se le propone vomitar.
- **De las pantallas:** recorren la app en Chrome como una persona y miden el contraste, el tamaño de la letra y el de los botones.
- **De Android:** cifrado, copias, alarmas y lo que la página puede pedir.
- **En un emulador:** con Android 13, 14 y 15 siguen una emergencia, toman una foto, sacan una copia y la vuelven a traer, reinician el teléfono, dejan sonar la alarma sin haberlo desbloqueado y revisan que en el disco no se lea nada.

Corren en GitHub Actions. Si pasan, la demostración se publica sola.

## In English

JJ Mascotas keeps a pet's vaccination card, prescriptions, photos and vet contacts, and tells the owner what to do in an emergency, one step per screen. There are 31 guides for dogs, cats, rabbits and other species, built as decision graphs: a test walks all 102 paths and fails if any of them ends nowhere or cites no source. Doses are only ever computed from what the vet prescribed (mg/kg), using integer arithmetic and drawn on a syringe.

It is vanilla JavaScript inside a thin Java/WebView wrapper, about 870 KB, with exact alarms that ring on a locked phone, per-file AES-256-GCM encryption backed by the Android Keystore, and an Argon2id-protected backup file. No accounts, no network permission. The guides have not been reviewed by a veterinarian yet, so no APK is published.

---

© 2026 JJ Software Creations. Código publicado como muestra de trabajo. Todos los derechos reservados. Las letras, los iconos y las bibliotecas de otros autores tienen [su propia licencia](nucleo/LICENCIAS.txt). Fotos de dominio público: la perra, de Rodion Kutsaev; el conejo, de Ray Hennessy; el gato, de Stefan van der Walt.
