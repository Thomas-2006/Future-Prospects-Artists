# Guía de instalación y ejecución en macOS

Pensada para una MacBook Air (Intel o Apple Silicon). Todos los comandos se escriben en la **Terminal** (Spotlight: `Cmd + Espacio`, escribe "Terminal"). También puedes usar la terminal integrada de Visual Studio Code (menú Terminal → New Terminal).

## 1. Instalar las herramientas (una sola vez)

1. **Node.js 20 o superior.** Descarga el instalador "LTS" desde https://nodejs.org y ábrelo. Para comprobarlo:
   ```bash
   node -v     # debe mostrar v20.x o superior
   npm -v
   ```
2. **Git.** Comprueba si ya está instalado con `git --version`. Si macOS te pide instalar las "Command Line Tools", acepta.
3. **Visual Studio Code**: https://code.visualstudio.com. Para abrir proyectos desde la terminal: en VS Code, `Cmd + Shift + P` → escribe "Shell Command: Install 'code' command in PATH".

## 2. Preparar la base de datos (elige una opción)

### Opción A: MongoDB Atlas (recomendada)
1. Crea una cuenta en https://www.mongodb.com/cloud/atlas y un clúster gratuito (M0).
2. **Database Access** → Add New Database User: crea un usuario y una contraseña (anótalos).
3. **Network Access** → Add IP Address → "Add Current IP Address" (o "Allow access from anywhere" solo para desarrollo).
4. **Database** → Connect → Drivers: copia la cadena de conexión. Se ve así:
   `mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/future_prospects_artists?retryWrites=true&w=majority`
   Reemplaza `USUARIO` y `CONTRASEÑA` (si la contraseña tiene símbolos como `@` o `#`, debes codificarlos, por ejemplo `@` = `%40`).

### Opción B: MongoDB local con Homebrew
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```
La cadena de conexión sería: `mongodb://127.0.0.1:27017/future_prospects_artists`

## 3. Descargar y abrir el proyecto

Si ya tienes la carpeta descomprimida:
```bash
cd ~/Desktop/Future-Prospects-Artists     # ajusta la ruta a donde la hayas guardado
code .                                    # abre el proyecto en VS Code
```
O clónalo desde GitHub:
```bash
git clone https://github.com/Thomas-2006/Future-Prospects-Artists.git
cd Future-Prospects-Artists
```

## 4. Configurar y ejecutar

En la terminal, dentro de la carpeta del proyecto:

```bash
npm install                              # instala todo (tarda 1 o 2 minutos)
cp backend/.env.example backend/.env     # crea tu archivo de configuración
openssl rand -hex 32                     # genera un secreto: cópialo
```

Abre `backend/.env` en VS Code y completa:
- `MONGODB_URI=` pega tu cadena de conexión (paso 2).
- `JWT_SECRET=` pega el secreto generado con `openssl` (mínimo 32 caracteres).

Luego inicia la aplicación:
```bash
npm run dev
```
Deberías ver `MongoDB conectado` y `API lista en http://localhost:4000`, y la web en **http://localhost:5173**. Para detenerla: `Control + C`.

### Probar que funciona
1. Abre http://localhost:5173 y presiona **Crear cuenta**.
2. Elige "Soy artista", completa el formulario, marca la casilla de privacidad y crea la cuenta.
3. Inicia sesión; en **Mi perfil** sube una foto, escribe tu biografía y presiona **Guardar cambios**.
4. Presiona **Ver perfil público**: es la página que verán los compradores.

Estado de la API: http://localhost:4000/api/health

## 5. Pruebas automáticas
```bash
npm test
```
La primera vez, el backend descarga un MongoDB temporal (unos 100 MB) para las pruebas; no toca tu base de datos real.

## 6. Crear una cuenta de administrador (opcional)
```bash
npm run create-admin -w backend -- "Tu Nombre" tu@correo.com "ClaveSegura1"
```

## 7. Subir cambios a GitHub
```bash
git status
git add .
git commit -m "feat: descripción del cambio (FPA-N)"
git push
```
Si es la primera vez, GitHub pedirá autenticación. La forma más simple:
```bash
brew install gh
gh auth login          # elige GitHub.com, HTTPS y "Login with a web browser"
```

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `Falta JWT_SECRET o es muy corto` | Completa `JWT_SECRET` en `backend/.env` con un valor de 32 o más caracteres. |
| `No se pudo iniciar el servidor: ... ECONNREFUSED` o `querySrv` | Revisa `MONGODB_URI`, que tu IP esté permitida en Atlas (Network Access) y que estés conectado a internet. |
| `bad auth: authentication failed` | Usuario o contraseña de Atlas incorrectos (recuerda codificar símbolos especiales). |
| `EADDRINUSE: address already in use :::4000` | Otro programa usa el puerto. Cierra la otra terminal o ejecuta `lsof -i :4000` para ver cuál es. |
| La web carga pero no inicia sesión | La API debe estar encendida; usa `npm run dev` (levanta las dos) y entra por http://localhost:5173. |
| `command not found: node` | Cierra y vuelve a abrir la Terminal después de instalar Node.js. |
