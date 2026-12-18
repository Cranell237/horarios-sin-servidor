# Guion del video

Duración prevista: **7 minutos**. Cada integrante habla unos 2:20. El texto es una guía: díganlo con sus palabras.

| Tiempo | Integrante | Tema | Preguntas que responde |
|---|---|---|---|
| 0:00 a 2:20 | Said Pinto | Problema, alternativas y decisión inicial | 1, 2 y 3 |
| 2:20 a 4:40 | Oscar Gonzabay | Demostración de E1, E2, E3 y el sitio real | 4 |
| 4:40 a 7:00 | Estalin Jaen | Demostración de E4 y E5, limitaciones y decisión final | 4, 5 y 6 |

**Preparación:** abrir el [README](README.md), una terminal en la carpeta con `node demo.js` y otra terminal libre. Tener en el navegador `http://127.0.0.1:3001` y `http://127.0.0.1:3002`. Oscar necesita además un celular con datos móviles, o una pestaña, con `https://horarios-cooperativa.pages.dev`. Si cada uno graba por separado, cada quien inicia su propia demo.

## Said Pinto (0:00 a 2:20)

**0:00, portada del README.**
"Somos Said Pinto, Oscar Gonzabay y Estalin Jaen. Elegimos la temática tres: publicación estática de información dinámica."

**0:15, secciones 3.1 a 3.3 del README.**
"Nuestro cliente ficticio es una cooperativa de transporte de Santa Elena. Sus horarios y precios cambian varias veces al día, y los pasajeros tienen que llamar o ir a la ventanilla. No quiere pagar un servidor mensual, su computador se apaga por la noche, el internet falla y no tiene personal de sistemas. Antes de elegir preguntaríamos cuánto cambian los datos, qué retraso es aceptable y si piensan vender boletos. Supusimos seis cambios y quinientas visitas al día, sin ventas."

**1:05, sección 4.1 (comparación).**
"Comparamos cuatro opciones. Un servidor en la oficina da control, pero depende de que ese equipo esté encendido. Un backend en la nube permite crecer, pero agrega mantenimiento y posibles pagos. Una hoja compartida es fácil, pero ofrece poco control. La última es generar páginas estáticas desde la hoja de cálculo y subirlas a un hosting."

**1:50, sección 4.3 (decisión inicial).**
"Elegimos el sitio estático en su versión más simple: sobrescribir los archivos, sin validar, con diez minutos de caché. También creíamos que sería lo más rápido. Oscar va a comprobar si teníamos razón."

## Oscar Gonzabay (2:20 a 4:40)

**2:20, navegador con las dos páginas y la terminal de la demo.**
"A la izquierda está el servidor de la oficina y a la derecha el sitio estático. Ahora apago la oficina."
*Escribir `apagar` y recargar ambas páginas.*
"La oficina dejó de responder y el sitio estático continúa. En la prueba fueron cero de veinte contra veinte de veinte."
*Mostrar el sitio de Cloudflare en el celular.*
"Y este es el sitio real, publicado en Cloudflare Pages: mi oficina está apagada y sigue abriendo. Eso sí, si cae el hosting, también perdemos el sitio."

**3:05, sección 8, tabla de E2.**
"Aquí nos equivocamos. El servidor dinámico atendió unas 8800 visitas por segundo y nuestro estático, leyendo del disco, unas 1900. Solo con el archivo en memoria subió a 25 000. Lo estático no es más rápido por sí solo, y con quinientas visitas al día la velocidad no decide."

**3:45, segunda terminal.**
*Ejecutar `node experimentos.js e3`.*
"Ahora cortamos la conexión mientras se publica. Con nuestro diseño inicial, los seis cortes dañaron el sitio: archivos incompletos o versiones mezcladas. Lo cambiamos: primero se sube todo a una carpeta nueva y al final se cambia un puntero. Con siete cortes, ninguno dañó el sitio. Pero en Cloudflare descubrimos algo más: durante unos 30 segundos alternó entre la versión vieja y la nueva, aunque cada página llegó completa. Estalin sigue con los datos."

## Estalin Jaen (4:40 a 7:00)

**4:40, `datos/horarios.csv` y la demo.**
*Cambiar `05:30` por `25:70`, guardar y escribir `publicar`.*
"Puse una hora imposible. El sistema bloquea la publicación y los pasajeros siguen viendo la versión anterior."
*Volver a `05:30`, guardar, escribir `publicar` y recargar el sitio.*
"Corregido, se publica. Detuvimos ocho de nueve errores. El que pasó fue un precio de 4,50 en lugar de 4: es creíble, así que debe revisarlo una persona."

**5:30, demo y sección 8, tabla de E5.**
*Escribir `antiguo` y recargar el sitio.*
"Otro riesgo es ver datos viejos. Con diez minutos de caché medimos hasta nueve minutos de retraso. Al preguntar siempre si hubo cambios bajó a cero, con diez veces más peticiones pequeñas. Y si la oficina pasa más de un día sin publicar, aparece este aviso."

**6:05, secciones 9 y 11.**
"La prueba en Cloudflare fue una sola y desde un solo lugar. Las cuotas las revisamos en la documentación. Ahí vimos que GitHub Pages no está pensado para operar un negocio, por eso cambiamos a Cloudflare Pages."

**6:30, sección 10.**
"Mantenemos el sitio estático, pero por disponibilidad y bajo mantenimiento, no por velocidad. Cambiamos la forma de publicar, la validación, la caché y el hosting. Si la cooperativa quisiera vender boletos, esta solución ya no alcanzaría y necesitaría un backend. Gracias."

## Posibles preguntas del docente

- **¿Por qué es estático si los datos cambian?** Porque las páginas se generan al publicar, no en cada visita.
- **¿Qué es publicar de forma atómica?** Que el cambio ocurre en un solo paso: se ve la versión anterior o la nueva, nunca un archivo a medias. Lo logramos en un servidor. En la red de Cloudflare hubo unos 30 segundos en que convivieron ambas versiones.
- **¿Por qué C1 fue más lento?** Nuestro servidor lee del disco varias veces por visita. No medimos cuánto aporta cada lectura.
- **¿Se usó inteligencia artificial?** Sí, como apoyo para el código y la redacción. Los resultados provienen de ejecutar las pruebas.
