# 🎵 YouTube Media Explorer

Aplicación web desarrollada con **HTML, CSS y JavaScript** que consume la **YouTube Data API v3** para buscar contenido musical, visualizar información de los videos y reproducirlos directamente desde la aplicación mediante el reproductor oficial de YouTube.

El objetivo del proyecto es poner en práctica el consumo de APIs REST, manipulación del DOM, programación asíncrona con `fetch` y el desarrollo de interfaces web responsivas sin utilizar frameworks.

---

## Características

- 🔍 Búsqueda de artistas, canciones y álbumes.
- ▶️ Reproductor integrado mediante YouTube IFrame API.
- 📄 Paginación de resultados.
- 🎯 Cuatro modos de ordenamiento:
  - Relevancia
  - Más vistas
  - Más recientes
  - Mejor valoración
- 🏷️ Filtros rápidos:
  - Todos
  - Videos oficiales
  - En vivo
  - Covers
  - Lyrics
- 👁️ Visualización de vistas y "Me gusta".
- ⏱️ Duración de cada video.
- 🌙 Modo oscuro automático según la configuración del sistema.
- ⚠️ Manejo de errores de la API y de la conexión.

---

## Tecnologías utilizadas

| Tecnología | Descripción |
|------------|-------------|
| HTML5 | Estructura de la aplicación |
| CSS3 | Diseño responsivo y modo oscuro |
| JavaScript (ES6+) | Lógica de la aplicación |
| YouTube Data API v3 | Obtención de resultados de búsqueda |
| YouTube IFrame API | Reproducción de videos |
| Tabler Icons | Iconografía |

---

## Estructura del proyecto

```text
youtube-music-explorer/
├── index.html
├── style.css
├── app.js
└── README.md
```

---

## Instalación

Este proyecto no requiere un servidor web ni dependencias externas.

1. Clona el repositorio.

```bash
git clone https://github.com/Nitolabs/youtube-music-explorer.git
```

2. Accede al directorio.

```bash
cd youtube-music-explorer
```

3. Abre `index.html` en tu navegador.

---

## Despliegue

La aplicación se encuentra disponible mediante **GitHub Pages**.

> 🌐 Disponible en:
> https://nitolabs.github.io/yt-media-explorer/

---

## Configuración

Para utilizar la aplicación es necesario disponer de una **API Key** de Google.

1. Accede a Google Cloud Console.
2. Crea un proyecto nuevo.
3. Habilita **YouTube Data API v3**.
4. Crea una **API Key**.
5. Introduce la clave en el campo correspondiente dentro de la aplicación.

---

## Conceptos aplicados

- Consumo de APIs REST.
- Programación asíncrona con `async/await`.
- Uso de `fetch`.
- Manipulación dinámica del DOM.
- Renderizado dinámico de componentes.
- Manejo de estados de la interfaz.
- Paginación.
- Responsive Design.
- Variables CSS.
- Dark Mode.
- Integración con APIs de Google.

---

## Limitaciones

- Requiere una API Key válida de Google.
- La cuota gratuita de la YouTube Data API v3 es de **10,000 unidades diarias**.
- La disponibilidad del contenido depende de las restricciones establecidas por YouTube.

---

## Posibles mejoras

- Guardar la API Key utilizando LocalStorage.
- Historial de búsquedas recientes.
- Sistema de favoritos.
- Listas de reproducción.
- Más filtros de búsqueda.
- Internacionalización (i18n).
- Separación del código JavaScript en módulos.

---

## Autor

**Dominic Alejandro Castillo González**

Estudiante de Técnico en Ingeniería en Computación.

GitHub: https://github.com/Nitolabs

---

## Licencia

Este proyecto fue desarrollado con fines educativos y de aprendizaje.
