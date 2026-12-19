# Publicación en el foro

## Pendiente antes de entregar (viernes 18 de diciembre de 2026, 23:59)

- [x] Grabar el video con el [guion](GUION_VIDEO.md) y subirlo. Dura 7 min 43 s.
- [x] Subir el código a un repositorio público: https://github.com/Cranell237/horarios-sin-servidor
- [x] Comprobar que el video, el sitio y el repositorio abren sin iniciar sesión.
- [x] Agregar el enlace del video aquí y en la sección 12 del [README](README.md).
- [x] Completar el número de grupo (02).
- [ ] Publicar un solo tema en el foro.

---

## Texto para el foro

La versión enmarcada está en [foro.html](foro.html): se copia todo el archivo y se pega en el código fuente (`<>`) del editor de EVA. El texto siguiente es la versión sin formato.

**Asunto:** Grupo 02 — Publicación estática de información dinámica

**Integrantes:**
Said Fausto Pinto Tamayo
Oscar Jordan Gonzabay Muñoz
Estalin Gabriel Jaen Garcia

**1. Escenario empresarial**
Una cooperativa de transporte ficticia de Santa Elena necesita publicar rutas, horarios, precios y estados que cambian varias veces al día. No puede pagar un servidor mensual, su computador se apaga por la noche, su internet es inestable y no tiene personal de sistemas. Supusimos 6 publicaciones y 500 visitas diarias, sin venta de boletos.

**2. Alternativas consideradas**
Comparamos un servidor en la oficina, un backend en la nube, un sitio estático generado desde un CSV y una hoja de cálculo compartida. Elegimos inicialmente el sitio estático en GitHub Pages, sobrescribiendo los archivos, sin validar los datos y con 10 minutos de caché.

**3. Experimentación**
- Oficina apagada: el servidor de la oficina respondió 0/20 peticiones y el sitio estático 20/20.
- Carga: el servidor dinámico atendió 8780 visitas/s, el estático leyendo del disco 1862 y el estático en memoria 25 183. Lo estático no siempre fue más rápido.
- Corte durante la publicación: el método inicial dañó el sitio en 6 de 6 cortes y el método atómico en 0 de 7.
- Datos con errores: la validación bloqueó 8 de 9 casos. No detecta un precio equivocado pero creíble.
- Caché: con 10 minutos hubo hasta 9 minutos de retraso; con revalidación, 0, a cambio de 10 veces más peticiones.
- Sitio real en Cloudflare Pages (https://horarios-cooperativa.pages.dev): respondió 20/20 con la oficina apagada. Al publicar una versión nueva, convivieron la anterior y la nueva hasta 33,3 s después, aunque ninguna página llegó incompleta.

Limitaciones: las cinco primeras pruebas se hicieron en un solo computador. La prueba en Cloudflare se realizó una vez y desde un solo lugar. Las cuotas se revisaron en la documentación oficial.

**4. Decisión final**
Mantuvimos el sitio estático por su disponibilidad y bajo mantenimiento, no por su velocidad. Modificamos la publicación (ahora atómica), agregamos validación y un aviso de datos antiguos, y reemplazamos la caché fija por revalidación. También cambiamos de GitHub Pages, cuyas condiciones restringen el uso para negocios en línea, a Cloudflare Pages, y comprobamos que funciona. Aceptamos una transición de unos 30 segundos entre versiones, porque cada página se entiende por sí sola. Si se vendieran boletos, haría falta un backend.

**5. Video explicativo y demostrativo**
https://1drv.ms/v/c/b4a4ebd0e9c3a318/IQCBVeP3kpnsQa-9SE1jJznSAce4xxwLlvlmzWNrkODXOxo?e=rosFsG

**6. Recursos y evidencias**
Sitio en línea: https://horarios-cooperativa.pages.dev
Código, pruebas y evidencias: https://github.com/Cranell237/horarios-sin-servidor
