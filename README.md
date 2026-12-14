<h1 align="center">Future Prospects Artists</h1>

<p align="center">
  <em>Portafolios, precios visibles y encargos para artistas visuales emergentes de Ecuador.</em>
</p>

<p align="center">
  <a href="https://github.com/Thomas-2006/Future-Prospects-Artists/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Thomas-2006/Future-Prospects-Artists/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Estado" src="https://img.shields.io/badge/Sprint%201-completado-2d43c6">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white">
</p>

<p align="center">
  <img src="docs/screenshots/inicio.png" alt="Página de inicio de Future Prospects Artists" width="860">
</p>

## ¿Qué es?

Muchos artistas con una técnica excepcional siguen en el anonimato: los algoritmos de las redes sociales premian la cantidad de publicaciones, las galerías cobran comisiones de hasta el 40 % y las ventas informales generan desconfianza.

**Future Prospects Artists** es un marketplace web donde el artista tiene su propio portafolio, publica obras con **precio visible** y recibe **encargos personalizados**, con pagos seguros y sin que un algoritmo decida quién se ve.

## Funcionalidades

| | Funcionalidad | Estado |
|---|---|---|
| 👤 | Registro de artistas y compradores, con contraseña cifrada | ✅ Disponible |
| 🔐 | Inicio de sesión seguro (JWT en cookie HTTP-only) y rutas protegidas | ✅ Disponible |
| 📜 | Consentimiento LOPDP: aceptación registrada, descarga y eliminación de datos | ✅ Disponible |
| 🎨 | Perfil de artista con foto, portada, técnicas y redes, y vista pública | ✅ Disponible |
| 🖼️ | Publicación de obras con imágenes en alta resolución y precio | 🔜 Sprint 2 |
| 🔎 | Catálogo público con búsqueda y filtros por técnica, precio y ciudad | 🔜 Sprint 2 |
| ✉️ | Encargos personalizados con seguimiento de hitos | 🔜 Sprint 3 |
| 💳 | Pagos con custodia (escrow), comisión transparente y reseñas verificadas | 🔜 Sprint 3 |
| 🛡️ | Panel de administración y moderación de contenido | 🔜 Sprint 4 |

## Así se ve

<table>
  <tr>
    <td width="60%"><img src="docs/screenshots/perfil-publico.png" alt="Perfil público de un artista"></td>
    <td width="40%"><img src="docs/screenshots/movil.png" alt="Versión móvil"></td>
  </tr>
  <tr>
    <td align="center"><sub>Perfil público del artista, con su cartela de datos</sub></td>
    <td align="center"><sub>Diseño responsivo (Mobile-First)</sub></td>
  </tr>
</table>

<sub>Capturas con datos de ejemplo.</sub>

## Tecnologías

| Capa | Herramientas |
|---|---|
| Interfaz | React 18, Vite, React Router |
| API | Node.js, Express 5, Zod (validación) |
| Base de datos | MongoDB Atlas con Mongoose (6 colecciones) |
| Imágenes | Almacenamiento en disco en desarrollo; Cloudinary previsto para el Sprint 2 |
| Calidad | Jest, Supertest, Vitest, Testing Library, GitHub Actions |
| Gestión | Jira (Scrum) y GitHub (GitFlow) |

## Cómo ejecutarlo

Requisitos: Node.js 20+, Git y una base de datos MongoDB (Atlas o local).

```bash
git clone https://github.com/Thomas-2006/Future-Prospects-Artists.git
cd Future-Prospects-Artists
npm install
cp backend/.env.example backend/.env    # completa MONGODB_URI y JWT_SECRET
npm run dev                             # web en :5173, API en :4000
```

Guía paso a paso para macOS: [docs/guia-instalacion-macos.md](docs/guia-instalacion-macos.md) · Endpoints: [docs/api.md](docs/api.md)

## Seguridad y privacidad

- Contraseñas con **bcrypt**; nunca se devuelven ni se guardan en texto plano.
- Sesión con **JWT en cookie `HttpOnly` y `SameSite=Strict`**: el token no es accesible desde JavaScript.
- Toda entrada se valida en el servidor; se bloquean intentos de inyección NoSQL y se limitan los intentos de acceso.
- Las imágenes se verifican por su contenido real, no por su extensión.
- Diseñado según la **LOPDP** (Ecuador): consentimiento informado y derechos de acceso y supresión de datos.

## Calidad

**93 pruebas automáticas** (69 del backend y 24 del frontend) que se ejecutan en cada cambio con GitHub Actions: `npm test`.

## Hoja de ruta

El proyecto avanza con Scrum en 4 sprints, entre el 26 de noviembre de 2026 y el 5 de febrero de 2027.

| Sprint | Fechas | Enfoque | Estado |
|---|---|---|---|
| 1 | 26 nov – 12 dic 2026 | Base MERN, seguridad, perfiles y Capítulo I | ✅ Completado |
| 2 | 13 dic – 29 dic 2026 | Portafolios visuales, catálogo y filtros | 🔄 En curso |
| 3 | 30 dic 2026 – 15 ene 2027 | Comisiones, pagos escrow y Capítulo II | ⏳ Pendiente |
| 4 | 16 ene – 5 feb 2027 | Administración, pruebas con usuarios, despliegue y Capítulo III | ⏳ Pendiente |

**Flujo de trabajo:** `main` (versiones estables, etiquetadas como `v0.1.0`), `develop` (integración) y una rama `feat/FPA-N-…` por historia de usuario de Jira.

## Documentación

- [Resumen del proyecto](Resumen%20del%20Proyecto.md)
- [Guía de instalación en macOS](docs/guia-instalacion-macos.md)
- [Referencia de la API](docs/api.md)

## Autoría

Proyecto de titulación de **Tecnología Superior en Desarrollo de Software**, PUCE TEC (Quito, Ecuador).

- **Autor:** Thomas Sebastián Nuñez Solorzano
- **Tutora:** Diana Esmeralda Molina Calvopiña

Parte del código fue desarrollada con la asistencia de Claude (Anthropic) y revisada por el autor.
