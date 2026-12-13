# Future-Prospects-Artists
Plataforma web especializada para artistas no conocidos de alto nivel. Diseñada para la exhibición de portafolios profesionales y la monetización de talento mediante el Stack MERN.

> Proyecto de titulación de Tecnología Superior en Desarrollo de Software, PUCE TEC. Autor: Thomas Sebastián Nuñez Solorzano. Tutora: Diana Esmeralda Molina Calvopiña.

## Estado del proyecto

El desarrollo sigue Scrum con 4 sprints gestionados en Jira (proyecto **FPA**).

| Sprint | Fechas | Enfoque | Estado |
|---|---|---|---|
| Sprint 1 | 26 nov – 12 dic 2026 | Base MERN, seguridad, perfiles y Capítulo I | Código entregado (FPA-7 a FPA-11) |
| Sprint 2 | 13 dic – 29 dic 2026 | Portafolios visuales, catálogo y filtros | Pendiente |
| Sprint 3 | 30 dic 2026 – 15 ene 2027 | Comisiones, pagos escrow y Capítulo II | Pendiente |
| Sprint 4 | 16 ene – 5 feb 2027 | Administración, UAT, despliegue y Capítulo III | Pendiente |

### Sprint 1: historias implementadas

| Jira | Historia | Qué incluye |
|---|---|---|
| FPA-7 | Entorno MERN y repositorio Git | Monorepo `backend/` + `frontend/`, conexión a MongoDB, modelos Mongoose, CI, GitFlow |
| FPA-8 | Registro con roles | Registro de artista o comprador, contraseña cifrada con bcrypt, correo único |
| FPA-9 | Inicio de sesión seguro | JWT firmado en cookie `HttpOnly` + `SameSite=Strict`, rutas protegidas |
| FPA-10 | Consentimiento LOPDP | Casilla obligatoria, fecha y hora de aceptación, descarga y eliminación de datos |
| FPA-11 | Perfil artístico | Edición del perfil, foto y banner, validación de enlaces, vista pública |

## Estructura

```
├── backend/                 API REST (Node.js + Express + Mongoose)
│   ├── src/
│   │   ├── config/          variables de entorno y conexión a MongoDB
│   │   ├── controllers/     lógica de cada endpoint
│   │   ├── middleware/      autenticación, roles, subida de archivos, errores
│   │   ├── models/          6 colecciones: users, artistProfiles, artworks, commissions, transactions, reviews
│   │   ├── routes/          rutas de la API
│   │   ├── services/        token JWT, almacenamiento de imágenes, comisiones
│   │   └── validators/      validación de datos con Zod
│   ├── scripts/             create-admin.js
│   └── test/                pruebas con Jest y Supertest
├── frontend/                interfaz (React + Vite)
│   └── src/ api/ components/ context/ pages/ styles/ utils/ __tests__/
├── docs/                    guías del proyecto
└── .github/workflows/       integración continua (CI)
```

## Requisitos

- Node.js 20 o superior y npm
- Git
- Una base de datos MongoDB: MongoDB Atlas (recomendado) o MongoDB local

Guía paso a paso para macOS: [docs/guia-instalacion-macos.md](docs/guia-instalacion-macos.md)

## Inicio rápido

```bash
npm install                              # instala backend y frontend (workspaces)
cp backend/.env.example backend/.env     # luego edita MONGODB_URI y JWT_SECRET
npm run dev                              # API en :4000 y web en :5173
```

Abre http://localhost:5173

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta API y web juntas |
| `npm run dev:api` / `npm run dev:web` | Levanta solo una de las dos |
| `npm test` | Ejecuta las pruebas del backend y del frontend |
| `npm run build` | Compila el frontend para producción |
| `npm run create-admin -w backend -- "Nombre" correo@ejemplo.com "Clave1234"` | Crea un administrador |

## API (Sprint 1)

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `GET /api/health` | Público | Estado de la API y de la base de datos |
| `POST /api/auth/register` | Público | Crea una cuenta (`artist` o `buyer`) |
| `POST /api/auth/login` | Público | Inicia sesión (cookie HTTP-only) |
| `POST /api/auth/logout` | Público | Cierra la sesión |
| `GET /api/auth/me` | Sesión | Usuario de la sesión actual |
| `GET /api/users/me/export` | Sesión | Descarga los datos personales (JSON) |
| `DELETE /api/users/me` | Sesión | Elimina la cuenta (requiere contraseña) |
| `GET/PUT /api/artists/me` | Artista | Ver y editar el perfil propio |
| `POST /api/artists/me/avatar` y `/banner` | Artista | Sube la foto de perfil o el banner |
| `GET /api/artists/:id` | Público | Perfil público de un artista |

## Seguridad

- Contraseñas con bcrypt (12 rondas); nunca se devuelven ni se guardan en texto plano.
- Sesión con JWT (HS256) en cookie `HttpOnly`, `SameSite=Strict` y `Secure` en producción. El token no es accesible desde JavaScript.
- Validación de toda entrada con Zod en el servidor; se rechazan objetos donde se esperan textos (inyección NoSQL).
- Mensajes de login genéricos y tiempo de respuesta uniforme (no revela si un correo existe).
- Límite de intentos en registro e inicio de sesión, cabeceras de seguridad (Helmet) y CORS restringido al origen del frontend.
- Imágenes: se verifica el tipo real por los primeros bytes del archivo, no por su extensión; máximo 5 MB.
- El rol `admin` no se puede elegir al registrarse.
- Consentimiento informado (LOPDP): se guarda la fecha y hora de aceptación; el titular puede descargar o eliminar sus datos.

## Pruebas

```bash
npm test -w backend    # 69 pruebas (Jest + Supertest; usa un MongoDB temporal en memoria)
npm test -w frontend   # 24 pruebas (Vitest + Testing Library)
```

Para probar contra otra base de datos, define `MONGODB_TEST_URI`.

## Flujo de trabajo (GitFlow)

- `main`: versiones estables (cada sprint se publica con una etiqueta, por ejemplo `v0.1.0`).
- `develop`: integración del trabajo en curso.
- `feat/FPA-N-descripcion`: una rama por historia de usuario de Jira; se integra a `develop` mediante Pull Request.
- Mensajes de commit con la clave de Jira, por ejemplo: `feat(auth): registro con roles (FPA-8)`.

Para proteger `main` en GitHub: Settings → Branches → Add branch ruleset → exigir Pull Request y que pase el CI.

## Herramientas y asistencia

Jira (gestión del backlog), GitHub (control de versiones), MongoDB Atlas, Cloudinary (previsto para el Sprint 2). Parte del código fue desarrollada con la asistencia de Claude (Anthropic) y revisada por el autor.
