# Horarios sin servidor: publicación estática de información dinámica

**Prueba de concepto para publicar información que cambia a diario sin mantener un backend en internet**

**Universidad Estatal Península de Santa Elena (UPSE)** · Carrera: **Ingeniería en Software** · Asignatura: **Sistemas Distribuidos y Cloud Computing**
Actividad: **Ingeniería bajo restricciones reales** · Temática seleccionada: **03. Publicación estática de información dinámica**

---

**Sitio en línea:** https://horarios-cooperativa.pages.dev

---

## 1. Descripción del proyecto

Una cooperativa de transporte (ficticia) necesita mostrar en internet sus rutas, horarios, precios y salidas demoradas o suspendidas. Los datos cambian varias veces al día, pero la cooperativa no puede pagar un servidor ni mantener uno encendido.

La solución evaluada convierte un archivo CSV, que la secretaria edita en una hoja de cálculo, en páginas HTML listas para subir a un hosting estático. El proyecto permite:

- **Generar** la portada, una página por ruta y un archivo JSON a partir del CSV.
- **Validar** los datos y bloquear la publicación si contienen errores.
- **Publicar de forma segura:** un corte a mitad de la publicación no deja páginas incompletas.
- **Avisar** al pasajero cuando los datos tienen más de 24 horas.
- **Comparar** esta solución con un servidor dinámico mediante cinco experimentos reproducibles, más una prueba en un hosting real.

| Sitio publicado | Aviso de datos antiguos |
|---|---|
| ![Tabla de horarios con salidas normales, demoradas y suspendidas](assets/sitio-normal.png) | ![La misma tabla con un aviso de que los datos se publicaron hace 30 horas](assets/aviso-datos-antiguos.png) |

**Conclusión en una línea:** mantuvimos el sitio estático porque sigue disponible con la oficina apagada, pero los experimentos nos obligaron a cambiar la forma de publicar, la validación, la caché y el hosting.

---

## 2. Integrantes del equipo

| Nombre completo | Parte que defiende en el video |
|---|---|
| **Said Fausto Pinto Tamayo** | Problema, restricciones, alternativas y decisión inicial |
| **Oscar Jordan Gonzabay Muñoz** | Disponibilidad, carga, publicación interrumpida y sitio real (E1, E2, E3 y E6) |
| **Estalin Gabriel Jaen Garcia** | Validación, caché, limitaciones y decisión final (E4 y E5) |

---

## 3. Fase 1: comprender el problema

### 3.1 Situación del cliente

Hoy los pasajeros llaman por teléfono o van a la ventanilla para conocer los horarios. Si una salida se suspende, muchos se enteran al llegar.

### 3.2 Necesidades

| Código | Necesidad |
|---|---|
| **N1** | Consultar los horarios desde un teléfono a cualquier hora, incluso con la oficina cerrada |
| **N2** | Actualizar los datos desde una hoja de cálculo, sin programar |
| **N3** | Evitar que un error de digitación o un corte de internet dañe la página |
| **N4** | Saber si la información que se está viendo es reciente |

### 3.3 Restricciones

| Tipo | Restricción | Consecuencia para el diseño |
|---|---|---|
| **Económica** | Sin mensualidad de servidor | Se priorizan las opciones gratuitas o con equipo propio |
| **Tecnológica** | Un computador de oficina que se apaga por la noche | El sitio no puede depender de ese equipo |
| **Tecnológica** | Internet inestable | La publicación puede cortarse a la mitad |
| **Operativa** | Sin personal de sistemas | Debe requerir poco mantenimiento |

### 3.4 Preguntas al cliente antes de elegir

1. ¿Cuántas veces al día cambian los horarios?
2. ¿Cuántos minutos de retraso en la información son aceptables?
3. ¿Se venderán boletos en línea o solo se informará?
4. ¿Quién publica y quién lo reemplaza si falta?
5. ¿Qué debe ver el pasajero si la oficina se queda sin internet?

### 3.5 Supuestos declarados

- 6 publicaciones y 500 visitas al día.
- Información pública, sin datos personales ni venta de boletos.
- Un retraso tolerable de pocos minutos.
- Los horarios y precios del CSV son inventados.

---

## 4. Fase 2: evaluar alternativas

### 4.1 Comparación

| Criterio | A. Servidor en la oficina | B. Backend en la nube | C. Sitio estático generado | D. Hoja de cálculo compartida |
|---|---|---|---|---|
| **Costo** | Electricidad y equipo siempre encendido | Puede exigir un plan de pago | Cabe en un plan gratuito | Gratuito |
| **Infraestructura** | Equipo, red y puerto abierto | Ninguna propia | Cualquier PC, solo al publicar | Ninguna propia |
| **Seguridad** | Expone la red de la oficina | Hay que proteger aplicación y base | Sin base de datos ni backend público | Riesgo de dar permisos de más |
| **Disponibilidad** | Depende de la oficina | Depende del proveedor | Depende del hosting, no de la oficina | Depende del proveedor |
| **Mantenimiento** | Alto | Medio | Bajo | Muy bajo |
| **Dependencia de terceros** | Baja | Alta | Media: los archivos se pueden mover | Alta |
| **Crecimiento** | Limitado por el equipo | Alto, permite ventas | Bueno para lectura, no para ventas | Bajo |

La tabla es una valoración del grupo, no una medición.

### 4.2 Costo estimado de la alternativa A

Un equipo de 60 W encendido todo el mes consume 0,06 kW × 24 h × 30 días = **43,2 kWh**. Con una tarifa de 0,10 USD/kWh serían unos **4,32 USD al mes**, sin contar reparaciones. La potencia y la tarifa son supuestos. No cotizamos la alternativa B.

### 4.3 Decisión inicial

Elegimos la **alternativa C** en su forma más simple:

- Un script que sobrescribe los archivos del sitio uno por uno.
- Sin validar los datos.
- Alojada en GitHub Pages, con su caché de 10 minutos.

La elegimos por costo, disponibilidad y porque creíamos que sería la más rápida. La Fase 3 pone a prueba esas razones.

---

## 5. Tecnologías utilizadas y justificación

| Componente | Tecnología | Justificación |
|---|---|---|
| **Generador, servidores y pruebas** | Node.js 24, solo módulos incluidos | No se instala ningún paquete: basta con Node para reproducir todo |
| **Datos de entrada** | CSV separado por `;` | Es texto simple: se edita en una hoja de cálculo o en el Bloc de notas |
| **Alternativa A (comparación)** | `node:http` + `node:sqlite` | Representa un backend real que consulta la base en cada visita |
| **Hosting estático (simulado)** | `node:http` con `ETag` y `Cache-Control` | Permite controlar la caché y provocar fallos sin afectar un servicio real |
| **Hosting estático (real)** | Cloudflare Pages, plan gratuito | Comprueba las conclusiones fuera de nuestro computador (E6) |
| **Sitio** | HTML y CSS, con un script breve para el aviso | Carga liviana: la portada pesa 2,5 KB |

No usamos Docker ni frameworks. El problema no los necesita.

---

## 6. Arquitectura final

```mermaid
flowchart LR
  subgraph Oficina["Oficina (se puede apagar)"]
    S["Secretaria edita el CSV"] --> V{"Validación"}
    V -- "con errores" --> X["Se bloquea; sigue la versión anterior"]
    V -- "correcto" --> G["Generar páginas"]
  end
  subgraph Hosting["Hosting estático"]
    N["Carpeta nueva v-N"] --> P["Cambiar el puntero 'actual'"]
  end
  G --> N
  P --> U["Teléfono del pasajero"]
```

1. **Validar:** `src/datos.js` revisa columnas, horas, precios, estados y duplicados, y compara los precios con los ya publicados.
2. **Generar:** `src/generar.js` produce 6 archivos (9,7 KB en total). Para Cloudflare se agrega `404.html`, la página de dirección inexistente.
3. **Subir:** `src/publicar.js` escribe todo en una carpeta nueva que el público todavía no ve.
4. **Activar:** al final se reemplaza el archivo `actual`, que indica qué carpeta mostrar. Es el único paso visible para el público.
   En Cloudflare Pages, los pasos 3 y 4 los realiza el servicio al subir el ZIP.
5. **Consultar:** el navegador pregunta si hubo cambios con `ETag` y descarga solo lo nuevo.

### Estructura del repositorio

```text
.
├── datos/
│   └── horarios.csv             # Datos que edita la secretaria
├── src/
│   ├── datos.js                 # Lectura y validación del CSV
│   ├── generar.js               # Páginas HTML, JSON y aviso de antigüedad
│   ├── publicar.js              # Publicación directa (inicial) y atómica (final)
│   ├── servidor-dinamico.js     # Alternativa A: consulta SQLite en cada visita
│   └── servidor-estatico.js     # Alternativa C: imita un hosting estático
├── evidencias/
│   ├── resultados.json          # Resultados en formato estructurado
│   ├── salida_experimentos.txt  # Salida completa de la consola
│   └── resultados_nube.json     # Mediciones en Cloudflare Pages (E6)
├── assets/                      # Capturas usadas en este documento
├── experimentos.js              # Los cinco experimentos locales
├── experimento-nube.js          # Medición del sitio real (E6)
├── preparar-nube.js             # Valida y genera el ZIP para Cloudflare Pages
├── demo.js                      # Demostración interactiva
├── GUION_VIDEO.md               # Guion de la defensa, por integrante
├── PUBLICACION_FORO.md          # Texto para el foro y lista de entrega
└── README.md
```

---

## 7. Guía de ejecución paso a paso

### Paso 1: comprobar el requisito

Se necesita **Node.js 24 o superior**.

```powershell
node -v
```

### Paso 2: abrir la carpeta

Con Git:

```powershell
git clone https://github.com/Cranell237/horarios-sin-servidor.git
cd horarios-sin-servidor
```

También se puede descargar el ZIP desde GitHub y abrir una terminal en la carpeta que contiene `experimentos.js`. No hace falta `npm install`.

### Paso 3: ejecutar los experimentos

```powershell
node experimentos.js
```

Tarda unos 25 segundos. Muestra las cinco tablas y reemplaza los archivos de `evidencias/`. Para ejecutar solo uno, sin modificar las evidencias:

```powershell
node experimentos.js e3
```

Se puede usar `e1`, `e2`, `e3`, `e4` o `e5`.

> **Nota:** las cifras de E2 cambian según el equipo y la ejecución. Las de este documento corresponden a `evidencias/resultados.json`. Si se vuelve a ejecutar la versión completa, hay que actualizar también los documentos.

### Paso 4: abrir la demostración

```powershell
node demo.js
```

Deja esta terminal abierta y visita:

- Servidor de la oficina: `http://127.0.0.1:3001`
- Sitio estático: `http://127.0.0.1:3002`

| Comando en la demo | Efecto |
|---|---|
| `apagar` | Detiene el servidor de la oficina |
| `encender` | Lo vuelve a iniciar |
| `publicar` | Valida el CSV y publica una versión nueva |
| `antiguo` | Publica con fecha de hace 30 horas, para ver el aviso |
| `salir` | Cierra todo |

### Paso 5: recorrido manual

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir ambas direcciones | Las dos muestran los horarios |
| 2 | Escribir `apagar` y recargar ambas | La oficina no responde; el sitio estático sí |
| 3 | En `datos/horarios.csv`, cambiar `05:30` por `25:70`, guardar y escribir `publicar` | `PUBLICACIÓN BLOQUEADA` y sigue visible la versión anterior |
| 4 | Restaurar `05:30`, guardar, escribir `publicar` y recargar | Aparece la versión nueva |
| 5 | Escribir `antiguo` y recargar | Aparece el aviso amarillo |

### Paso 6: medir el sitio en línea

```powershell
node experimento-nube.js
```

Necesita internet. Con la demo cerrada o después de `apagar`, muestra `servidorOficina: 'no responde'` y `sitioPublico: '20/20'`. No modifica las evidencias.

### Paso 7: publicar una versión nueva en Cloudflare Pages

```powershell
node preparar-nube.js 3
```

El número es la versión; la última publicada al entregar es la 2. El programa valida el CSV y compara los precios con los del sitio en línea. Si encuentra errores, no genera nada. Si es correcto, crea `tmp/nube-v3.zip`, que se sube desde el panel de Cloudflare: proyecto `horarios-cooperativa`, **Create deployment**, **Production** y **Save and deploy**. Solo puede hacerlo quien tenga acceso a la cuenta.

**Si algo falla:** un error `EADDRINUSE` indica que el puerto 3001 o 3002 está ocupado, normalmente por otra demo abierta. Un error sobre `node:sqlite` indica que la versión de Node es antigua.

---

## 8. Fase 3: experimentar y comprobar

**Entorno:** Intel i7-12650H, 16 GB de RAM, Windows y Node 24.18. De E1 a E5 son procesos y peticiones HTTP reales en un mismo computador. E6 usa Cloudflare Pages.

| Prueba | Pregunta | Tipo | Respuesta |
|---|---|---|---|
| **E1** | ¿El sitio sigue en línea si se apaga la oficina? | Adversa | Sí |
| **E2** | ¿Lo estático siempre es más rápido? | Comparativa | **No** |
| **E3** | ¿Qué pasa si se corta la publicación? | Adversa | El diseño inicial dañaba el sitio |
| **E4** | ¿Qué pasa si el CSV tiene errores? | Adversa | Se bloquean 8 de 9 |
| **E5** | ¿Cuánto tarda el pasajero en ver un cambio? | Comparativa | Hasta 9 minutos con la caché inicial |
| **E6** | ¿Se confirma en un hosting real? | Comprobación | Sí, con una excepción al publicar |

### E1. Se apaga la oficina

**Procedimiento:** terminamos el proceso del servidor de la oficina y enviamos 20 peticiones a cada alternativa.

| Alternativa | Oficina encendida | Oficina apagada |
|---|---|---|
| A. Servidor en la oficina | 20/20 | **0/20** |
| C. Sitio estático | 20/20 | **20/20** |

**Interpretación:** C cumple la necesidad N1. Sin embargo, si cae el propio hosting también responde 0/20. El punto de falla no desaparece, se traslada al proveedor.

### E2. Carga de visitas

**Procedimiento:** 5000 visitas con 50 simultáneas. Se muestra la mediana de 5 repeticiones. No hubo fallos. El p95 es el tiempo que no supera el 95 % de las visitas.

| Alternativa | Visitas por segundo | p95 |
|---|---|---|
| A. Dinámico con SQLite en disco | 8780 | 6,5 ms |
| C1. Estático que lee el disco en cada visita | **1862** | 28,7 ms |
| C2. Estático con el archivo en memoria | 25 183 | 2,6 ms |

**Interpretación:** el resultado contradijo lo que esperábamos. C1 fue unas 4,7 veces más lento que el servidor dinámico, y lo estático solo ganó al servirse desde memoria. Además, con 500 visitas al día cualquiera de los tres alcanza. La velocidad no justifica elegir C en este caso.

### E3. Se corta la conexión al publicar

**Procedimiento:** interrumpimos la publicación en cada paso posible y dejamos a medias el archivo de ese momento. Luego revisamos si el sitio visible está completo y si todos los archivos son de la misma versión.

| Publicación | Archivo truncado | Versiones mezcladas | Sitio dañado |
|---|---|---|---|
| Directa (diseño inicial) | 6 | 5 | **6 de 6 cortes** |
| Atómica (diseño final) | 0 | 0 | **0 de 7 cortes** |

La atómica tiene un paso más: el cambio del puntero. Así se ve la portada cuando la publicación directa se corta en el primer archivo:

![Portada incompleta después de cortar la publicación directa](assets/e3-publicacion-cortada.png)

**Interpretación:** el diseño inicial incumplía la necesidad N3. Un pasajero podía ver una tabla incompleta sin saberlo.

### E4. Datos con errores

**Procedimiento:** introducimos nueve errores en copias del CSV. El diseño inicial no revisaba los datos, así que publicaba cualquiera de ellos.

| Error en el CSV | Con validación |
|---|---|
| Hora imposible (25:70) | Bloqueado |
| Precio vacío | Bloqueado |
| Precio negativo | Bloqueado |
| Coma decimal (4,00) | Bloqueado |
| Horario duplicado | Bloqueado |
| Columna de precio borrada | Bloqueado |
| Archivo sin filas | Bloqueado |
| Precio 40.00 en vez de 4.00 | Bloqueado: cambia más de 50 % |
| Ruta R1 a 4.50 en vez de 4.00 | **Se publica** |

**Interpretación:** se bloquearon 8 de 9 y el CSV correcto pasó sin errores. El noveno es un precio creíble, que solo puede detectar una persona que lo revise.

### E5. Información atrasada

**Procedimiento:** un pasajero consulta cada minuto durante una hora. Se repite con el cambio publicado en 49 minutos distintos. Las peticiones son reales y el reloj es simulado.

| Caché | Retraso medio | Retraso máximo | Peticiones al hosting | Descargas completas |
|---|---|---|---|---|
| `max-age=600` (10 minutos) | 4,6 min | 9 min | 294 | 98 |
| `no-cache` con `ETag` | 0 min | 0 min | 2940 | 98 |

**Interpretación:** `no-cache` no significa "sin caché". El navegador pregunta si el archivo cambió y lo descarga solo en ese caso. Elimina el retraso a cambio de 10 veces más peticiones pequeñas. Como se consulta una vez por minuto, el máximo medido es 9; en teoría puede acercarse a 10.

Si la oficina pasa días sin internet, el sitio sigue visible con datos viejos. Por eso agregamos el aviso a las 24 horas, que cubre la necesidad N4.

### E6. Sitio real en Cloudflare Pages

**Procedimiento:** publicamos las páginas en **https://horarios-cooperativa.pages.dev**. Con el servidor de la oficina apagado hicimos 20 peticiones. Después publicamos la versión 2 y consultamos las 6 páginas cada medio segundo, desde un solo equipo.

| Medición | Resultado |
|---|---|
| Sitio público con la oficina apagada | **20/20** (mediana 22 ms, máximo 210 ms) |
| Caché que aplica Cloudflare | `max-age=0, must-revalidate` con `ETag` |
| Revalidación sin cambios | Respuesta 304 con 0 bytes de contenido |
| Primera página nueva visible | 2,4 s después de publicar |
| Última página anterior visible | **33,3 s** después de publicar |
| Consultas con versiones mezcladas | **22 de 159** |
| Páginas incompletas o con error | 0 |
| Dirección inexistente | Versión 1: 200 con la portada. Versión 2: 404, tras agregar `404.html` |

**Interpretación:** confirma E1 y la revalidación de E5 en un servicio real. También corrige una conclusión de E3: cada página llegó siempre completa, pero durante unos 30 segundos Cloudflare alternó entre la versión anterior y la nueva. Nuestro cambio de puntero es atómico en un solo servidor, no en una red de servidores. Para horarios es aceptable, porque cada página se entiende por sí sola e indica su versión. Es una única medición, así que el tiempo puede variar.

---

## 9. Verificación de cuotas de servicios gratuitos

Documentación oficial consultada el 18 de diciembre de 2026.

| Servicio | Límite publicado | Demanda estimada |
|---|---|---|
| **GitHub Pages** | Sitio de hasta 1 GB; 100 GB al mes y 10 compilaciones por hora (límites flexibles) | 9,7 KB, unos 145 MB al mes y 6 publicaciones al día |
| **Cloudflare Pages (gratuito)** | 500 compilaciones al mes, 20 000 archivos y peticiones estáticas sin límite | 180 publicaciones al mes y 7 archivos |

Los 145 MB resultan de 500 visitas × 30 días × 9,7 KB, suponiendo que cada visita descarga todo el sitio.

**Hallazgo:** la capacidad sobra en ambos. Lo que cambió nuestra decisión fueron las condiciones de uso: GitHub Pages no permite usarse como hosting gratuito para operar un negocio en línea. Una página informativa podría ser aceptable, pero es un riesgo si luego se venden boletos.

**Fuentes:** [límites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [límites de Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) · [peticiones estáticas](https://developers.cloudflare.com/pages/functions/pricing/) · [caché de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/). La caché de 10 minutos la observamos en la cabecera `Cache-Control: max-age=600` de `pages.github.com`.

---

## 10. Fase 4: reconsiderar las decisiones

| Decisión inicial | Decisión final | Evidencia |
|---|---|---|
| Sitio estático generado | **Se mantiene** | E1 y E6: 20/20 con la oficina apagada, también en el hosting real |
| "Es mejor porque es más rápido" | **Se descarta** el argumento | E2: no siempre es más rápido y la demanda es baja |
| Sobrescribir los archivos uno por uno | **Cambia** a publicación atómica | E3: de 6 de 6 cortes dañinos a 0 de 7 |
| Suponer que todos ven la versión nueva al mismo tiempo | **Se corrige:** hay una transición breve | E6: versiones mezcladas hasta 33,3 s después de publicar |
| Publicar el CSV sin revisar | **Cambia** a validar y bloquear | E4: 8 de 9 errores detenidos |
| Caché de 10 minutos | **Cambia** a revalidación con `ETag` | E5: de hasta 9 minutos de retraso a 0 en la simulación; E6: es la política que aplica Cloudflare |
| Sin aviso de antigüedad | **Se agrega** un aviso a las 24 horas | E5: un sitio visible puede estar desactualizado |
| GitHub Pages | **Cambia** a Cloudflare Pages | Sección 9 (condiciones de uso) y E6 (funcionamiento comprobado) |

**Cuándo dejaría de servir esta solución:** si la cooperativa vende boletos, asigna asientos o muestra la ubicación de los buses en tiempo real. Eso necesita un backend.

---

## 11. Limitaciones y aspectos por investigar

### Limitaciones de las pruebas

- E6 se midió una sola vez, desde un solo lugar y durante pocos minutos. No demuestra la disponibilidad a largo plazo.
- Las cuotas provienen de la documentación; no intentamos agotarlas.
- De E1 a E5, cliente y servidores comparten computador, así que E2 no incluye la latencia de internet. Sus cifras sirven para comparar, no para predecir.
- No probamos con un equipo antiguo ni con usuarios reales.
- En E3 el corte se provoca por programa en puntos definidos; no es un corte eléctrico.
- Una hoja de cálculo puede guardar `4.00` como `4` o `4,00`. La validación lo bloquea, pero obliga a corregir el formato. No probamos el proceso con una secretaria.
- El JavaScript del navegador debe estar activo para que aparezca el aviso de antigüedad.

### Por investigar

- Cuánto varía la transición entre versiones en otros momentos y lugares.
- Cómo automatizar la subida, que hoy se hace a mano desde el panel.
- Quién aprueba los cambios de precio antes de publicar.
- Cómo proteger la cuenta del hosting.
- Qué hacer si el proveedor cambia su plan gratuito.

---

## 12. Uso de inteligencia artificial

Usamos herramientas de IA como apoyo para el código y la redacción, algo que la actividad permite. Los resultados provienen de ejecutar las pruebas y se pueden reproducir con la sección 7.

---

## 13. Enlaces de entrega

- **Sitio en línea:** https://horarios-cooperativa.pages.dev
- **Repositorio:** https://github.com/Cranell237/horarios-sin-servidor
- **Video explicativo y demostrativo (5 a 8 minutos):** *(agregar enlace público)*
- **Guion de la defensa:** [GUION_VIDEO.md](GUION_VIDEO.md)
- **Texto para el foro:** [PUBLICACION_FORO.md](PUBLICACION_FORO.md)
- **Evidencias:** [resultados.json](evidencias/resultados.json) · [salida_experimentos.txt](evidencias/salida_experimentos.txt) · [resultados_nube.json](evidencias/resultados_nube.json)
