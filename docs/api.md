# Referencia de la API (Sprint 1)

URL base en desarrollo: `http://localhost:4000/api`. La sesión viaja en una cookie `HttpOnly`; el frontend la envía automáticamente.

## Endpoints

| Método y ruta | Acceso | Descripción |
|---|---|---|
| `GET /health` | Público | Estado de la API y de la base de datos |
| `POST /auth/register` | Público | Crea una cuenta (`artist` o `buyer`); exige `acceptTerms: true` |
| `POST /auth/login` | Público | Inicia sesión (establece la cookie) |
| `POST /auth/logout` | Público | Cierra la sesión |
| `GET /auth/me` | Sesión | Usuario de la sesión actual |
| `GET /users/me/export` | Sesión | Descarga los datos personales (JSON) |
| `DELETE /users/me` | Sesión | Elimina la cuenta (requiere contraseña) |
| `GET /artists/me` | Artista | Perfil propio |
| `PUT /artists/me` | Artista | Edita el perfil propio |
| `POST /artists/me/avatar` | Artista | Sube la foto de perfil (`multipart`, campo `image`) |
| `POST /artists/me/banner` | Artista | Sube la imagen de portada |
| `GET /artists/:id` | Público | Perfil público de un artista |

## Reglas principales

- **Registro:** nombre de 2 a 80 caracteres, correo único, contraseña de 8 a 72 caracteres con letras y números. El rol `admin` no se puede elegir.
- **Perfil:** biografía de hasta 500 caracteres, hasta 8 técnicas, y enlaces `https` de Instagram, Behance y TikTok validados por dominio.
- **Imágenes:** JPG, PNG o WEBP de hasta 5 MB; se verifica el contenido real del archivo.
- **Errores:** respuestas JSON `{ "message": "...", "errors": { "campo": "..." } }`. Códigos usados: 400, 401, 403, 404, 409, 413 y 429.

## Estructura del código

```
backend/src/
├── config/        variables de entorno y conexión a MongoDB
├── controllers/   lógica de cada endpoint
├── middleware/    autenticación, roles, subida de archivos y errores
├── models/        6 colecciones: users, artistProfiles, artworks, commissions, transactions, reviews
├── routes/        rutas de la API
├── services/      token JWT, almacenamiento de imágenes, comisiones
└── validators/    validación con Zod
```

## Crear un administrador

```bash
npm run create-admin -w backend -- "Nombre Apellido" correo@ejemplo.com "ClaveSegura1"
```
