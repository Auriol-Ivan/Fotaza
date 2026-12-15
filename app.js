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
import { rateLimit } from "express-rate-limit";

import {
    obtenerPublicaciones,
    buscarPorEtiqueta
} from "./src/models/publicacionesModel.js";

import { obtenerUsuarioPorEmail, obtenerUsuarioPorId } from "./src/models/usuariosModel.js";
import { obtenerComentariosPorImagen } from "./src/models/comentariosModel.js";
import { existeSeguimiento } from "./src/models/seguidoresModel.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;
const SESSION_SECRET = process.env.SESSION_SECRET;
const esProduccion = process.env.NODE_ENV === "production";

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET no está configurado correctamente");
}

// Pug
app.set("view engine", "pug");
app.set("views", "./src/views");

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        name: "fotaza.sid",
        secret: SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: esProduccion,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        }
    })
);

async function validarSesionWeb(req, res, next) {

    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }

    try {
        const usuario = await obtenerUsuarioPorId(
            req.session.usuarioId
        );

        if (!usuario) {
            return req.session.destroy(() => {
                res.clearCookie("fotaza.sid");
                res.redirect("/login");
            });
        }

        req.usuario = usuario;
        req.session.nombre = usuario.nombre;
        req.session.rolId = usuario.rol_id;

        next();

    } catch (error) {
        console.error("Error al validar sesión:", error);
        res.status(500).send("No se pudo verificar la sesión");
    }
}

// Rutas
app.use("/usuarios", usuariosRoutes);
app.use("/publicaciones", publicacionesRoutes);
app.use("/imagenes", imagenesRoutes);
app.use("/comentarios", comentariosRoutes);
app.use("/seguidores", seguidoresRoutes);
app.use("/valoraciones", valoracionesRoutes);
app.use("/etiquetas", etiquetasRoutes);

// Página principal
// Página principal
app.get("/", validarSesionWeb, async (req, res) => {

    try {

        const publicaciones = await obtenerPublicaciones();

        for (const publicacion of publicaciones) {

            for (const imagen of publicacion.imagenes) {

                imagen.comentarios =
                    await obtenerComentariosPorImagen(
                        imagen.id
                    );

            }

            publicacion.siguiendo =
                !!(
                    await existeSeguimiento(
                        req.usuario.id,
                        publicacion.usuario_id
                    )
                );
        }

        res.render("index", {
            publicaciones,
            usuario: req.usuario.nombre,
            usuarioId: req.usuario.id
        });

    } catch (error) {

        console.error("Error al cargar publicaciones:", error);

        res.status(500).send(
            "No se pudieron cargar las publicaciones"
        );

    }
});

// Mostrar formulario de inicio de sesión
app.get("/login", (req, res) => {
    res.render("login");
});

// Cerrar sesión
app.get("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error("Error al cerrar sesión:", error);
            return res.status(500).send(
                "No se pudo cerrar la sesión"
            );
        }

        res.clearCookie("fotaza.sid");
        res.redirect("/login");
    });
});

// Buscar publicaciones
app.get("/buscar", validarSesionWeb, async (req, res) => {

    try {

        const publicaciones =
            await buscarPorEtiqueta(
                req.query.etiqueta
            );

        res.render("resultadosBusqueda", {
            publicaciones,
            etiqueta: req.query.etiqueta
        });

    } catch (error) {

        console.error("Error al buscar publicaciones:", error);

        res.status(500).send(
            "No se pudo realizar la búsqueda"
        );

    }
});

// Procesar inicio de sesión
const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: "Demasiados intentos de inicio de sesión. Intentá nuevamente en 15 minutos."
});

app.post("/login", limitarLogin, async (req, res) => {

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

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(401).send(
                "Correo o contraseña incorrectos"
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