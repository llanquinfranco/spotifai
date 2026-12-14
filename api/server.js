require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const logger = require("./middlewares/logger");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const playlistRoutes = require("./routes/playlistRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(logger);
app.use(express.json());
app.use("/assets", express.static(path.join(__dirname, "assets")));

// Rutas de la API
app.use("/api/playlists/", playlistRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
    res.json({
        mensaje: "API REST de SpotiFAI",
        endpoints: {
            playlists: {
                listado: "GET /api/playlists",
                detalle: "GET /api/playlists/:id",
                crear: "POST /api/playlists (JWT + admin)",
                actualizar: "PUT /api/playlists/:id (JWT + admin)",
                eliminar: "DELETE /api/playlists/:id (JWT + admin)",
            },
            usuarios: {
                login: "POST /api/users/login",
                registro: "POST /api/users/register",
            },
        },
    });
});

// Middlewares de cierre
app.use(notFound);
app.use(errorHandler);

/* 
const iniciarServidor = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        app.listen(PORT, () => {
            console.log(`Servidor escuchando en el puerto ${PORT} [Entorno: ${process.env.NODE_ENV || "development"}]`);
        });
    } catch (error) {
        console.error("No se pudo iniciar el servidor debido a un fallo en la base de datos.");
        process.exit(1);
    }
};

iniciarServidor();
*/
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT} [Entorno: ${process.env.NODE_ENV || "development"}]`);
});
