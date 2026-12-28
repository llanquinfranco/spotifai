<div align="center">
  <img src="web/public/icons/iconofaigrande.png" alt="Logo de SpotiFAI" width="96" />
  <h1>SpotiFAI</h1>
  <p>Aplicación multiplataforma para descubrir playlists de Spotify, consultar sus canciones y reproducir previews.</p>
  <p>React + Vite · React Native + Expo · Node.js + Express · MongoDB</p>
</div>

---

## Acerca del proyecto

SpotiFAI es una aplicación para descubrir playlists de Spotify organizadas por categoría. Permite recorrer un catálogo, consultar los datos y las canciones de cada lista, reproducir previews disponibles y abrir playlists o canciones en Spotify.

El repositorio contiene una API REST compartida por dos clientes:

- **Web:** interfaz React construida con Vite.
- **Mobile:** aplicación React Native con Expo Router.
- **API:** servidor Express que persiste playlists, usuarios y consultas en MongoDB.

Las playlists se cargan desde archivos JSON de datos o se importan desde una URL pública de Spotify mediante Apify. La API puede completar metadatos de álbumes usando Spotify Web API.

## Funcionalidades

### Descubrimiento de playlists

- Página de inicio con una playlist aleatoria.
- Catálogo paginado de playlists ordenado por nombre.
- Detalle de playlist con categoría, descripción y lista de canciones.
- Información de cada canción: título, artistas, álbum, año, duración y disponibilidad de preview.
- Reproducción de previews disponibles y enlaces para abrir contenido en Spotify.

### Administración

- Inicio de sesión con JWT.
- Importación de playlists públicas a partir de su URL de Spotify.
- Edición de nombre, categoría y descripción.
- Eliminación de playlists.
- Recepción de consultas desde el formulario de contacto.
- Bandeja de consultas con filtros por estado y actualización entre `pendiente` y `resuelta`.

### Clientes

- Aplicación web adaptable a distintos tamaños de pantalla.
- Aplicación mobile con navegación por pestañas mediante Expo Router.
- Preguntas frecuentes (FAQ), formulario de contacto y vistas administrativas en ambos clientes.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Web | React, Vite, React Router DOM, JavaScript y CSS |
| Mobile | React Native, Expo, Expo Router, `expo-audio`, `expo-secure-store` |
| API | Node.js, Express y `express-async-handler` |
| Persistencia | MongoDB y Mongoose |
| Autenticación | JSON Web Token (`jsonwebtoken`), bcrypt y `jwt-decode` |
| Datos de playlists | JSON de Apify y Apify Actor API |
| Metadatos de álbumes | Spotify Web API con caché local en el backend |

## Arquitectura

```text
┌─────────────────────────────┐        ┌──────────────────────────────┐
│ web/                        │        │ mobile/                      │
│ React + Vite                │        │ React Native + Expo Router   │
│ Navegador                   │        │ Expo Go / dispositivo        │
└──────────────┬──────────────┘        └──────────────┬───────────────┘
               │ HTTP / JSON                          │ HTTP / JSON
               └──────────────────┬───────────────────┘
                                  ▼
                     ┌────────────────────────┐
                     │ api/                   │
                     │ Node.js + Express      │
                     │ JWT, rutas y servicios │
                     └───────────┬────────────┘
                                 │ Mongoose
                                 ▼
                     ┌────────────────────────┐
                     │ MongoDB                │
                     │ Playlists, usuarios y  │
                     │ consultas              │
                     └────────────────────────┘

       API ─────► Apify: importación de playlists desde una URL
       API ─────► Spotify Web API: metadatos de álbumes
```

Los dos clientes comparten la misma API. Las credenciales de Apify, Spotify y MongoDB se configuran únicamente en el backend; no deben incluirse en las aplicaciones web o mobile.

## Estructura del repositorio

```text
spotifai/
├── api/
│   ├── controllers/          # Playlists, usuarios y consultas
│   ├── data/                 # Snapshots JSON de playlists
│   ├── middlewares/          # Autenticación, logging y errores
│   ├── models/               # Esquemas Mongoose
│   ├── routes/               # Rutas de la API REST
│   ├── scripts/seed.js       # Importación de JSON y sincronización del admin
│   ├── services/             # Integración con Apify y Spotify
│   ├── .cache/               # Caché local de álbumes (generada en ejecución)
│   ├── .env.example
│   └── server.js
├── web/
│   ├── public/               # Imágenes, iconos y capturas
│   ├── src/
│   │   ├── components/       # Cards, formularios, navegación y controles
│   │   ├── contexts/         # Estado de autenticación
│   │   ├── pages/            # Páginas de la aplicación
│   │   ├── styles/           # Estilos
│   │   ├── api.js            # URL base de la API
│   │   ├── App.jsx           # Rutas web
│   │   └── main.jsx          # Montaje de React
│   ├── package.json
│   └── vite.config.js
├── mobile/
│   ├── assets/               # Imágenes e iconos
│   ├── src/
│   │   ├── app/              # Rutas Expo Router
│   │   ├── components/       # Cards, formularios y controles RN
│   │   ├── contexts/         # Estado de autenticación
│   │   ├── services/api.js   # URL base y respuesta JSON
│   │   └── theme/            # Colores, tipografías y estilos comunes
│   ├── .env.example
│   ├── app.json
│   └── package.json
└── README.md
```

## Modelos de datos

Los modelos se encuentran en `api/models/`. `Playlist`, `User` y `Message` usan marcas de tiempo (`createdAt` y `updatedAt`) y no devuelven `__v`.

### `Playlist`

| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | Identificador MongoDB. |
| `idJsonOrigen` | Number | Identificador derivado usado por el seed para actualizar el snapshot correspondiente. |
| `idPlaylistSpotify` | String | Identificador de la playlist en Spotify. |
| `nombre` | String | Nombre de la playlist; obligatorio. |
| `descripcion` | String | Descripción. |
| `categoria` | String | Categoría asignada al importar o cargar el JSON. |
| `imagenPlaylistUrl` | String | URL de la portada de la playlist. |
| `playlistSpotifyUrl` | String | Enlace a la playlist en Spotify. |
| `canciones` | Array de tracks | Canciones importadas y sus metadatos. |

### Track dentro de `canciones`

| Campo | Tipo | Descripción |
|---|---|---|
| `idCancionSpotify` | String | Identificador del track en Spotify. |
| `titulo` | String | Título. |
| `artistas` | Array de String | Artistas del track. |
| `duracion` | String | Duración formateada. |
| `nombreAlbum` | String | Nombre del álbum. |
| `idAlbum` | String | Identificador usado para buscar metadatos del álbum. |
| `imagenAlbumUrl` | String | Portada del álbum, cuando está disponible. |
| `cancionSpotifyUrl` | String | Enlace al track en Spotify. |
| `previewUrl` | String o null | URL de la preview, si la fuente la proporciona. |
| `fechaLanzamiento` | String | Fecha de lanzamiento del álbum. |
| `esExplicita` | Boolean | Indica si el track está marcado como explícito. |

### `User`

| Campo | Tipo | Descripción |
|---|---|---|
| `username` | String | Nombre de usuario único. |
| `email` | String | Correo único, guardado en minúsculas. |
| `password` | String | Hash de contraseña; no se devuelve en las respuestas de autenticación. |
| `rol` | String | `cliente` o `admin`; por defecto, `cliente`. |

### `Message`

| Campo | Tipo | Descripción |
|---|---|---|
| `nombre` | String | Nombre de quien consulta. |
| `correo` | String | Correo normalizado en minúsculas. |
| `mensaje` | String | Texto de la consulta. |
| `estado` | String | `pendiente` o `resuelta`; inicialmente `pendiente`. |

## Rutas de las aplicaciones

### Web

| Ruta | Acceso esperado | Pantalla |
|---|---|---|
| `/` | Público | Inicio y playlist aleatoria. |
| `/playlists` | Público | Catálogo paginado. |
| `/playlists/:id` | Público | Detalle y canciones. |
| `/faq` | Público | Preguntas frecuentes. |
| `/contacto` | Público | Formulario de consultas. |
| `/login` | Público | Inicio de sesión administrativo. |
| `/admin/crear-playlist` | Admin | Importación de playlist. |
| `/admin/editar-playlist/:id` | Admin | Edición de metadatos. |
| `/admin/consultas` | Admin | Bandeja de consultas. |

### Mobile

| Ruta Expo Router | Acceso esperado | Pantalla |
|---|---|---|
| `/(tabs)` | Público | Inicio con playlist aleatoria. |
| `/(tabs)/playlists` | Público | Catálogo con carga paginada al desplazarse. |
| `/(tabs)/faq` | Público | Preguntas frecuentes. |
| `/(tabs)/contacto` | Público | Formulario de consultas. |
| `/playlists/:id` | Público | Detalle de playlist y tracks. |
| `/login` | Público | Inicio de sesión administrativo. |
| `/admin/crear-playlist` | Admin | Importación de playlist. |
| `/admin/editar-playlist/:id` | Admin | Edición de metadatos de playlist. |
| `/admin/consultas` | Admin | Administración de consultas. |

## API REST

La API responde en JSON. Las rutas privadas reciben el token en el encabezado:

```http
Authorization: Bearer <token>
```

| Método | Endpoint | Acceso en la API | Resultado |
|---|---|---|---|
| `GET` | `/` | Público | Mensaje y listado informativo de endpoints. |
| `GET` | `/api/playlists?page=1&limit=3` | Público | Página de playlists sin el arreglo de canciones; incluye `page`, `limit`, `total`, `totalPages` y `hasMore`. El límite máximo es 50. |
| `GET` | `/api/playlists/random` | Público | Playlist aleatoria sin canciones; incluye `cantidadCanciones`. |
| `GET` | `/api/playlists/:id` | Público | Playlist completa con canciones. |
| `POST` | `/api/playlists` | Admin | Importa desde `playlistSpotifyUrl` y `categoria`, y persiste el resultado. |
| `PUT` | `/api/playlists/:id` | Admin | Actualiza `nombre`, `categoria` o `descripcion`. No reemplaza tracks ni permite cambiar la URL de origen. |
| `DELETE` | `/api/playlists/:id` | Admin | Elimina la playlist. |
| `POST` | `/api/users/register` | Público | Registra un usuario con rol `cliente`. |
| `POST` | `/api/users/login` | Público | Devuelve `{ token, user }`; el JWT vence en una hora. |
| `POST` | `/api/messages` | Público | Valida y guarda una consulta. |
| `GET` | `/api/messages` | Admin | Devuelve las consultas más recientes primero. |
| `PATCH` | `/api/messages/:id` | Admin | Cambia el estado entre `pendiente` y `resuelta`. |

La autorización de las operaciones administrativas se valida en el backend, además de los controles de navegación de cada cliente. Los errores generales de la API usan `{ "message": "..." }`.

## Requisitos

- Node.js y npm compatibles con las dependencias instaladas.
- MongoDB local o una instancia de MongoDB Atlas.
- Para importar playlists desde el formulario de administración: un token de Apify.
- Para completar metadatos de álbumes: credenciales de Spotify Web API.
- Para ejecutar mobile en Android: Android Studio Emulator o un dispositivo con Expo Go.

## Instalación y ejecución

Cada aplicación administra sus propias dependencias. No hay un `package.json` único en la raíz.

### 1. Instalar dependencias

Desde la raíz del repositorio, instalá cada proyecto:

```powershell
cd api
npm install
cd ..\web
npm install
cd ..\mobile
npm install
cd ..
```

### 2. Configurar e iniciar la API

Copiá `api/.env.example` como `api/.env`, completá como mínimo `MONGODB_URI` y `JWT_SECRET`, y agregá las credenciales de servicios externos que vayas a utilizar.

Desde la carpeta `api/`:

```powershell
npm run dev
```

La API escucha en `http://localhost:5000` por defecto. Para iniciar sin Nodemon:

```powershell
npm start
```

### 3. Configurar e iniciar la web

Creá `web/.env` con la URL local de la API:

```env
VITE_API_URL=http://localhost:5000
```

Desde `web/`:

```powershell
npm run dev
```

Abrí la URL que informa Vite, normalmente `http://localhost:5173`.

### 4. Configurar e iniciar mobile

Creá `mobile/.env` y configurá la URL que el dispositivo puede usar para llegar a la API:

```env
EXPO_PUBLIC_API_URL=[http://10.0.2.2:5000](http://10.0.2.2:5000)
```

`10.0.2.2` es la dirección especial para acceder desde un emulador Android a la PC anfitriona. En un teléfono físico, reemplazala por la IPv4 Wi-Fi de la PC, por ejemplo `http://192.166.2.30:5000`; ambos dispositivos deben estar en la misma red y el firewall debe permitir el puerto del backend.

Desde `mobile/`:

```powershell
npm start
```

Para abrir Expo con túnel cuando el teléfono no alcanza Metro por LAN:

```powershell
npx expo start --tunnel
```

El túnel de Expo resuelve el acceso al bundle de desarrollo, no reemplaza la URL del backend: `EXPO_PUBLIC_API_URL` igualmente debe apuntar a una API accesible desde el dispositivo. Reiniciá Expo después de cambiar el `.env`.

## Variables de entorno

### API (`api/.env`)

| Variable | Uso |
|---|---|
| `PORT` | Puerto de Express; por defecto, `5000`. |
| `MONGODB_URI` | Cadena de conexión a MongoDB. Requerida para iniciar la API. |
| `JWT_SECRET` | Secreto para firmar y verificar JWT. Usá un valor largo y privado. |
| `NODE_ENV` | Entorno; el middleware muestra más detalles de errores fuera de producción. |
| `APIFY_TOKEN` | Necesario al importar una playlist desde el formulario administrativo. |
| `APIFY_ACTOR_ID` | Actor de Apify; si falta, el servicio usa `automation-lab~spotify-scraper`. |
| `SPOTIFY_CLIENT_ID` | Credencial del backend para Spotify Web API. |
| `SPOTIFY_CLIENT_SECRET` | Secreto del backend para Spotify Web API. |
| `SEED_ADMIN_USERNAME` | Nombre de usuario para crear o actualizar el admin durante el seed. |
| `SEED_ADMIN_EMAIL` | Correo del admin del seed. |
| `SEED_ADMIN_PASSWORD` | Contraseña inicial del admin; se almacena como hash. |

Las credenciales de Spotify se utilizan para enriquecer datos de álbumes; si no están configuradas, ese enriquecimiento no puede realizarse.

### Web (`web/.env`)

| Variable | Uso |
|---|---|
| `VITE_API_URL` | URL base de la API; localmente suele ser `http://localhost:5000`. |

### Mobile (`mobile/.env`)

| Variable | Uso |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL base de la API accesible desde Android/iOS. Es pública en el bundle: no coloques secretos aquí. |

No subas archivos `.env` con credenciales. Los `.gitignore` de las aplicaciones excluyen estos archivos; compartí solo las plantillas sin secretos.

## Carga inicial de datos

Los snapshots JSON se guardan en `api/data/`, un archivo por playlist. Con MongoDB configurado, desde `api/` ejecutá:

```powershell
npm run seed
```

El seed:

- Lee y normaliza los archivos `.json` de `api/data/`.
- Requiere que cada playlist tenga nombre y categoría.
- Inserta o actualiza cada documento usando `idJsonOrigen` como clave de sincronización.
- Enriquece los datos de álbum con Spotify Web API cuando estén disponibles las credenciales.
- Crea o actualiza el administrador solo si están configuradas las tres variables `SEED_ADMIN_*`.
- No borra de MongoDB los documentos que no aparezcan en los JSON actuales.

El seed no es una operación de limpieza o reemplazo total de la base. Probalo primero con una base de desarrollo.

## Fuentes externas y previews

- **Apify:** al crear una playlist desde el panel admin, la API envía la URL a un Actor de Spotify scraper y normaliza el resultado antes de guardarlo en MongoDB.
- **Spotify Web API:** el backend consulta álbumes para completar portada y fecha de lanzamiento. La caché se escribe en `api/.cache/spotify-albums.json`, ignorado por Git.
- **Previews:** en playlists de más de 100 tracks, solo los primeros 100 incluyen preview de audio; el resto se importa sin preview.
- **Disponibilidad externa:** Apify, Spotify, las previews y las imágenes dependen de servicios de terceros y pueden no estar disponibles para todas las playlists.

La caché de álbumes es un archivo local del servidor, no una base compartida. En despliegues con almacenamiento efímero o varias instancias puede reiniciarse o no compartirse entre instancias.

## Comandos disponibles

| Directorio | Comando | Descripción |
|---|---|---|
| `api/` | `npm run dev` | Inicia Express con Nodemon. |
| `api/` | `npm start` | Inicia Express con Node.js. |
| `api/` | `npm run seed` | Carga o actualiza playlists y, si corresponde, el admin. |
| `api/` | `npm test` | Sin suite de pruebas configurada. |
| `web/` | `npm run dev` | Inicia Vite en desarrollo. |
| `web/` | `npm run build` | Genera la compilación web en `dist/`. |
| `web/` | `npm run preview` | Previsualiza la compilación de Vite. |
| `web/` | `npm run lint` | Ejecuta ESLint. |
| `mobile/` | `npm start` | Inicia Expo/Metro. |
| `mobile/` | `npm run android` | Inicia Expo con destino Android. |
| `mobile/` | `npm run ios` | Inicia Expo con destino iOS. |
| `mobile/` | `npm run web` | Inicia la versión web de Expo. |

## Seguridad y consideraciones

- El catálogo y el detalle son públicos; las operaciones de administración requieren JWT y rol `admin` en el backend.
- El registro público, si se usa directamente, crea cuentas con rol `cliente`; el rol no se debe aceptar desde el cuerpo del registro.
- Las contraseñas se guardan como hashes y no se devuelven desde los endpoints de autenticación.
- `MONGODB_URI`, `JWT_SECRET`, `APIFY_TOKEN` y las credenciales de Spotify deben permanecer en el backend y fuera del control de versiones.
- `EXPO_PUBLIC_API_URL` y las variables `VITE_*` se incorporan al cliente; no son lugares para guardar secretos.
- CORS está habilitado con `cors()` sin restricción de orígenes.
- Las consultas se guardan en MongoDB y son accesibles desde los endpoints administrativos.

## Capturas

### Web



### Mobile



## Contexto

Trabajo Práctico Final – Facultad de Informática – Universidad Nacional del Comahue (UNCo).
