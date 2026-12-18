# Guion del video

Duración prevista: **entre 6 y 7 minutos**. La actividad exige entre 5 y 8. El texto es una guía: díganlo con sus palabras.

| Tiempo aproximado | Integrante | Tema | Preguntas de la actividad |
|---|---|---|---|
| 0:00 a 2:10 | Said Pinto | Problema, alternativas y decisión inicial | 1, 2 y 3 |
| 2:10 a 4:30 | Oscar Gonzabay | Oficina apagada, carga, corte al publicar y sitio real (E1, E2, E3 y E6) | 4 y 5 |
| 4:30 a 6:50 | Estalin Jaen | Datos con errores, caché, limitaciones y decisión final (E4 y E5) | 4, 5 y 6 |

En cada parte, lo que está entre comillas se dice y lo que está *en cursiva* se hace.

## Antes de grabar

| Integrante | Qué debe tener abierto |
|---|---|
| **Said** | El [README en GitHub](https://github.com/Cranell237/horarios-sin-servidor) |
| **Oscar** | README; terminal 1 con `node demo.js`; terminal 2 libre en la misma carpeta; dos ventanas del navegador lado a lado, a la izquierda `http://127.0.0.1:3001` y a la derecha `http://127.0.0.1:3002`; otra pestaña o un celular con `https://horarios-cooperativa.pages.dev` |
| **Estalin** | README; terminal con `node demo.js`; `http://127.0.0.1:3002` en el navegador; `datos/horarios.csv` en el Bloc de notas o VS Code, no en Excel |

- Oscar y Estalin necesitan Node.js 24 o superior y la versión más reciente del proyecto. Quien ya lo clonó la obtiene con `git pull`.
- Cada uno puede grabar por separado con su propia demo. Si graban seguido en un mismo equipo, sirve la misma demo.
- No ejecuten `node experimentos.js` sin indicar una prueba: reemplaza las cifras guardadas.
- Aumenten el tamaño de letra de la terminal para que se lea.

---

## Said Pinto (0:00 a 2:10)

**1. Mostrar la portada del README.**

"Somos Said Pinto, Oscar Gonzabay y Estalin Jaen. Elegimos la temática tres: publicación estática de información dinámica. Es decir, cómo publicar datos que cambian a diario sin mantener un servidor encendido en internet."

**2. Mostrar las secciones 3.1 a 3.3.**

"Nuestro cliente ficticio es una cooperativa de transporte de Santa Elena. Sus horarios y precios cambian varias veces al día, y los pasajeros tienen que llamar o ir a la ventanilla. La cooperativa no puede pagar un servidor mensual, su computador se apaga por la noche, el internet falla y no tiene personal de sistemas."

**3. Mostrar las secciones 3.4 y 3.5.**

"Antes de elegir una tecnología preguntaríamos cuánto cambian los datos, qué retraso es aceptable y si piensan vender boletos. Como es un caso ficticio, supusimos seis publicaciones y quinientas visitas al día, sin ventas."

**4. Mostrar la tabla de la sección 4.1.**

"Comparamos cuatro alternativas. La primera es un servidor en la oficina: da control, pero si ese equipo se apaga, el servicio se cae. La segunda es un backend en la nube: permite crecer, pero agrega mantenimiento y posibles pagos. La tercera es generar páginas estáticas a partir de una tabla y subirlas a un hosting gratuito. La cuarta es compartir una hoja de cálculo: es lo más fácil, pero ofrece poco control."

**5. Mostrar la sección 4.3.**

"Inicialmente elegimos la tercera, el sitio estático, en su versión más simple: sobrescribir los archivos, sin revisar los datos y con diez minutos de caché. Al principio pensábamos alojarlo en GitHub Pages, pero lo descartamos y hoy está en Cloudflare Pages; al final explicamos por qué. Elegimos esta alternativa por costo, por disponibilidad y porque creíamos que sería la más rápida. Ahora Oscar va a comprobar si teníamos razón."

---

## Oscar Gonzabay (2:10 a 4:30)

**1. Mostrar las dos ventanas del navegador y la terminal 1.**

"A la izquierda está el servidor de la oficina, que consulta una base de datos en cada visita. A la derecha está el sitio estático, que solo entrega páginas ya hechas. Voy a simular que la oficina se apaga."

*Escribir `apagar` y recargar las dos ventanas.*

"La oficina dejó de responder y el sitio estático continúa. En la prueba automática, la oficina respondió cero de veinte peticiones y el sitio estático, veinte de veinte."

**2. Mostrar `https://horarios-cooperativa.pages.dev`.**

"Este es el sitio real, publicado en Cloudflare Pages. Sigue abriendo aunque la oficina esté apagada. La limitación es que, si falla el hosting, también perdemos el sitio: ahora dependemos de ese proveedor."

**3. Mostrar la tabla de E2, en la sección 8.**

"Aquí nos equivocamos. Esperábamos que lo estático fuera más rápido, pero el servidor dinámico atendió unas 8800 visitas por segundo y el estático, leyendo del disco, unas 1900. Solo ganó al tener el archivo en memoria, con unas 25 000. Con quinientas visitas al día cualquiera alcanza, así que la velocidad no es una razón para elegirlo."

**4. Pasar a la terminal 2.**

*Ejecutar `node experimentos.js e3`.*

"Ahora cortamos la conexión en cada paso de la publicación. Con el diseño inicial, los seis cortes dañaron el sitio: quedaron archivos incompletos o versiones mezcladas."

*Mostrar la captura de E3 en el README, donde la tabla aparece incompleta.*

"Así lo vería un pasajero. Lo corregimos subiendo todo a una carpeta nueva y cambiando al final un puntero. De siete cortes, ninguno dañó el sitio."

**5. Mostrar la tabla de E6.**

"En Cloudflare descubrimos algo más: después de publicar, la versión anterior y la nueva convivieron unos 30 segundos, aunque cada página llegó completa. Estalin continúa con los datos."

---

## Estalin Jaen (4:30 a 6:50)

**1. Mostrar `datos/horarios.csv`.**

"Esta es la tabla que edita la secretaria. Voy a cometer un error a propósito: una hora que no existe."

*Cambiar `05:30` por `25:70`, guardar y escribir `publicar` en la terminal.*

"El sistema bloquea la publicación, indica la fila del error y los pasajeros siguen viendo la versión anterior."

*Volver a poner `05:30`, guardar, escribir `publicar` y recargar el sitio.*

"Al corregirlo, se publica una versión nueva."

**2. Mostrar la tabla de E4, en la sección 8.**

"Probamos nueve errores y detuvimos ocho. El que pasó fue un precio de 4,50 en lugar de 4 dólares. Es un valor creíble, así que el programa no puede saber que está mal: debe revisarlo una persona."

**3. Mostrar la tabla de E5.**

"Otro riesgo es ver información atrasada. Con diez minutos de caché, la simulación dio hasta nueve minutos de retraso. Si el navegador pregunta siempre si hubo cambios, el retraso baja a cero, a cambio de diez veces más peticiones pequeñas."

*Escribir `antiguo` y recargar el sitio.*

"Y si la oficina pasa más de un día sin publicar, aparece este aviso para que el pasajero confirme en ventanilla."

**4. Mostrar las secciones 9 y 11.**

"También tenemos limitaciones. La prueba en Cloudflare se hizo una sola vez y desde un solo lugar, y las cuotas las revisamos en la documentación, sin intentar agotarlas. Ahí vimos que GitHub Pages, nuestra idea inicial, no permite usarse para operar un negocio en línea. Por eso publicamos en Cloudflare Pages."

**5. Mostrar la tabla de la sección 10.**

"Nuestra decisión final es mantener el sitio estático, pero por disponibilidad y bajo mantenimiento, no por velocidad. Cambiamos la forma de publicar, agregamos la validación y el aviso, y reemplazamos la caché y el hosting. Si la cooperativa quisiera vender boletos, esta solución ya no alcanzaría y necesitaría un backend. Gracias."

---

## Si algo sale mal al grabar

| Problema | Solución |
|---|---|
| `EADDRINUSE` al abrir la demo | Hay otra demo abierta. Ciérrala escribiendo `salir` en su terminal |
| La página no cambia | Recargar después de ver `Versión N publicada` |
| `PUBLICACIÓN BLOQUEADA` sin querer | Revisar la fila indicada; la hora va como `05:30` y el precio como `4.00` |
| El CSV quedó modificado | Ejecutar `git restore datos/horarios.csv` |

## Posibles preguntas del docente

- **¿Por qué es estático si los datos cambian?** Porque las páginas se generan al publicar, no en cada visita.
- **¿Quién puede cambiar los datos?** Solo la oficina. El pasajero consulta; el sitio no tiene formularios ni inicio de sesión.
- **¿Qué es publicar de forma atómica?** Que el cambio ocurre en un solo paso: se ve la versión anterior o la nueva, nunca un archivo a medias. Lo logramos en un servidor. En la red de Cloudflare hubo unos 30 segundos en que convivieron ambas versiones.
- **¿Por qué el estático que lee del disco fue más lento?** Nuestro servidor lee del disco varias veces por visita. No medimos cuánto aporta cada lectura.
- **¿Llegaron a usar GitHub Pages?** No. Fue la idea inicial y la descartamos al leer sus condiciones de uso. En GitHub solo está el código; el sitio está en Cloudflare Pages.
- **¿Por qué el sitio muestra un aviso amarillo?** Porque pasaron más de 24 horas desde la última publicación. Es una función del diseño, no un error.
- **¿Se usó inteligencia artificial?** Sí, como apoyo para el código y la redacción. Los resultados provienen de ejecutar las pruebas.
