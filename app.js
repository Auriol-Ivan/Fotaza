import express from "express";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import session from "express-session";

import usuariosRoutes from "./src/routes/usuariosRoutes.js";
import publicacionesRoutes from "./src/routes/publicacionesRoutes.js";
import imagenesRoutes from "./src/routes/imagenesRoutes.js";
import comentariosRoutes from "./src/routes/comentariosRoutes.js";
import seguidoresRoutes from "./src/routes/seguidoresRoutes.js";
import valoracionesRoutes from "./src/routes/valoracionesRoutes.js";
import etiquetasRoutes from "./src/routes/etiquetasRoutes.js";

import {
    obtenerPublicaciones,
    buscarPorEtiqueta
} from "./src/models/publicacionesModel.js";

import { obtenerUsuarioPorEmail } from "./src/models/usuariosModel.js";
import { obtenerComentariosPorPublicacion } from "./src/models/comentariosModel.js";
import { existeSeguimiento } from "./src/models/seguidoresModel.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

// Pug
app.set("view engine", "pug");
app.set("views", "./src/views");

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret: "fotaza-secreto",
        resave: false,
        saveUninitialized: false
    })
);

// Rutas
app.use("/usuarios", usuariosRoutes);
app.use("/publicaciones", publicacionesRoutes);
app.use("/imagenes", imagenesRoutes);
app.use("/comentarios", comentariosRoutes);
app.use("/seguidores", seguidoresRoutes);
app.use("/valoraciones", valoracionesRoutes);
app.use("/etiquetas", etiquetasRoutes);

// Página principal
app.get("/", async (req, res) => {

    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }

    const publicaciones = await obtenerPublicaciones();

    for (const publicacion of publicaciones) {

        publicacion.comentarios =
            await obtenerComentariosPorPublicacion(
                publicacion.id
            );

        publicacion.siguiendo =
            !!(
                await existeSeguimiento(
                    req.session.usuarioId,
                    publicacion.usuario_id
                )
            );
    }

    res.render("index", {
        publicaciones,
        usuario: req.session.nombre,
        usuarioId: req.session.usuarioId
    });
});

// Mostrar formulario de inicio de sesión
app.get("/login", (req, res) => {
    res.render("login");
});

// Cerrar sesión
app.get("/logout", (req, res) => {

    req.session.destroy(() => {
        res.redirect("/login");
    });

});

// Buscar publicaciones
app.get("/buscar", async (req, res) => {

    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }

    const publicaciones =
        await buscarPorEtiqueta(
            req.query.etiqueta
        );

    res.render("resultadosBusqueda", {
        publicaciones,
        etiqueta: req.query.etiqueta
    });
});

// Procesar inicio de sesión
app.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).send(
                "Debés ingresar el correo y la contraseña"
            );
        }

        const usuario = await obtenerUsuarioPorEmail(
            email.trim()
        );

        if (!usuario) {
            return res.status(401).send(
                "Correo o contraseña incorrectos"
            );
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).send(
                "Correo o contraseña incorrectos"
            );
        }

        req.session.regenerate((error) => {

            if (error) {
                console.error("Error al regenerar sesión:", error);

                return res.status(500).send(
                    "No se pudo iniciar sesión"
                );
            }

            req.session.usuarioId = usuario.id;
            req.session.nombre = usuario.nombre;
            req.session.rolId = usuario.rol_id;

            res.redirect("/");
        });

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        res.status(500).send(
            "Ocurrió un error al iniciar sesión"
        );
    }
});

// Servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});