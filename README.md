# SpotiFAI

Aplicación web para descubrir playlists de Spotify.

**Trabajo Práctico Final - Laboratorio de Programación, Facultad de Informática (FAI).**

## Descripción

SpotiFAI permite explorar playlists organizadas por temática y consultar sus canciones. Los datos de cada playlist se guardan en archivos JSON con los campos seleccionados desde la API pública de Spotify. El backend Express expone esos datos al frontend.

La aplicación se está migrando a una arquitectura con React y Vite para el cliente, y Node.js y Express para la API. Para este trabajo no se incorpora una base de datos: la consigna no la requiere y se mantiene la persistencia en archivos JSON.

## Funcionalidades

- Inicio o dashboard.
- Listado de playlists con paginación y carga progresiva.
- Detalle de una playlist y sus canciones.
- Formulario para crear y editar playlists.
- Navegación entre las distintas vistas.

## Tecnologías

- React
- Vite
- Node.js
- Express
- JSON para almacenar los datos
- Spotify Web API como origen de los datos seleccionados

## Rutas del frontend

| Ruta | Vista | Descripción |
|---|---|---|
| `/` | Inicio | Dashboard o redirección al listado |
| `/playlists` | Playlists | Listado paginado de playlists |
| `/playlists/new` | Crear playlist | Formulario de alta |
| `/playlists/:id` | Detalle | Información de una playlist y sus canciones |
| `/playlists/:id/edit` | Editar playlist | Formulario para modificar nombre o descripción |

## Rutas de la API

El backend expone la API bajo `/api/playlist`:

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/playlist` | Obtener playlists paginadas |
| `GET` | `/api/playlist/:id` | Obtener una playlist por ID |
| `POST` | `/api/playlist` | Crear una playlist |
| `PUT` | `/api/playlist/:id` | Actualizar nombre o descripción |

Para el listado, la aplicación puede enviar `page` y `limit`, por ejemplo `GET /api/playlist?page=1&limit=3`. El informe indica que el listado se entrega de a tres playlists; hay que ajustar los nombres de los parámetros y el formato de respuesta a lo que implemente el router Express.

## Estructura del proyecto

Estructura propuesta para separar frontend y backend durante la migración:

```text
spotifai/
├── backend/
│   ├── 
├── frontend/
│   ├── src
│   └── vite.config.js
└── README.md
```

La estructura puede ajustarse a la organización real del repositorio.

## Requisitos

- Node.js y npm.

## Instalación y ejecución

Los siguientes comandos suponen que existen las carpetas `backend` y `frontend`, y que cada una tiene su propio `package.json` con un script `dev`. Actualizarlos si los nombres o scripts finales son distintos.

Terminal 1 — backend:

```bash
cd backend
npm install
npm run dev
```

Terminal 2 — frontend:

```bash
cd frontend
npm install
npm run dev
```

Configurar la URL de la API en `frontend/.env.local`, por ejemplo:

```env
VITE_API_URL=http://localhost:3000/api
```

Las variables `VITE_*` están disponibles en el navegador; no guardar secretos ni credenciales privadas de Spotify en ellas.

## Datos de Spotify

Las playlists se representan mediante archivos JSON con los datos que la aplicación necesita mostrar. Antes de publicar o volver a distribuir esos archivos, revisar las condiciones vigentes de Spotify para el uso y almacenamiento de datos obtenidos desde su API. Mantener el repositorio privado no reemplaza esa revisión.
