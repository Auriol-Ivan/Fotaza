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
import denunciasComentariosRoutes from "./src/routes/denunciasComentariosRoutes.js";
import denunciasRoutes from "./src/routes/denunciasRoutes.js";
import interesesRoutes from "./src/routes/interesesRoutes.js";
import notificacionesRoutes from "./src/routes/notificacionesRoutes.js";
import favoritosRoutes from "./src/routes/favoritosRoutes.js";
import coleccionesRoutes from "./src/routes/coleccionesRoutes.js";
import { rateLimit } from "express-rate-limit";
import {
    obtenerPublicaciones,
    ordenarPublicacionesInicio,
    obtenerPublicacionesDeSeguidos,
    buscarPublicacionesAvanzada
} from "./src/models/publicacionesModel.js";
import { obtenerUsuarioPorEmail, obtenerUsuarioPorId } from "./src/models/usuariosModel.js";
import { obtenerComentariosPorImagen } from "./src/models/comentariosModel.js";
import { existeSeguimiento } from "./src/models/seguidoresModel.js";
import { obtenerMotivosDenuncia } from "./src/models/denunciasComentariosModel.js";
import { contarNotificacionesNoLeidas } from "./src/models/notificacionesModel.js";
import { obtenerIdsFavoritos } from "./src/models/favoritosModel.js";
import { obtenerColecciones } from "./src/models/coleccionesModel.js";
import { mostrarPerfil } from "./src/controllers/perfilesController.js";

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
app.use("/", denunciasRoutes);

app.use("/", interesesRoutes);

app.use("/", notificacionesRoutes);

app.use("/", favoritosRoutes);

app.use("/", coleccionesRoutes);

async function validarSesionWeb(req, res, next) {

    req.usuario = null;

    if (!req.session.usuarioId) {
        return next();
    }

    try {

        const usuario = await obtenerUsuarioPorId(
            req.session.usuarioId
        );

        if (!usuario) {

            return req.session.destroy(error => {

                if (error) {
                    console.error(error);

                    return res.status(500).send(
                        "No se pudo eliminar la sesión inválida"
                    );
                }

                res.clearCookie("fotaza.sid");

                next();

            });
        }

        req.usuario = usuario;
        req.session.nombre = usuario.nombre;
        req.session.rolId = usuario.rol_id;

        next();

    } catch (error) {

        console.error("Error al validar sesión:", error);

        res.status(500).send(
            "No se pudo verificar la sesión"
        );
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
app.use("/denuncias-comentarios", denunciasComentariosRoutes);

// Página principal
app.get("/", validarSesionWeb, async (req, res) => {

    try {

        const autenticado = !!req.usuario;

        const notificacionesNoLeidas = autenticado
            ? await contarNotificacionesNoLeidas(req.usuario.id)
            : 0;

        const idsFavoritos = autenticado
            ? await obtenerIdsFavoritos(req.usuario.id)
            : [];

        const colecciones = autenticado
            ? await obtenerColecciones(req.usuario.id)
            : [];

        const motivosDenuncia = autenticado
            ? await obtenerMotivosDenuncia()
            : [];

        const soloSeguidos = req.query.filtro === "seguidos";

        if (soloSeguidos && !autenticado) {
            return res.redirect("/login");
        }

        const publicaciones = soloSeguidos
            ? await obtenerPublicacionesDeSeguidos(req.usuario.id)
            : ordenarPublicacionesInicio(
                await obtenerPublicaciones(
                    !autenticado,
                    req.usuario?.id ?? null
                )
            );

        for (const publicacion of publicaciones) {

            publicacion.esFavorito = idsFavoritos.includes(
                publicacion.id
            );

            publicacion.siguiendo = false;

            if (autenticado) {

                for (const imagen of publicacion.imagenes) {

                    imagen.comentarios =
                        await obtenerComentariosPorImagen(
                            imagen.id
                        );

                }

                if (publicacion.usuario_id !== req.usuario.id) {

                    publicacion.siguiendo =
                        !!(
                            await existeSeguimiento(
                                req.usuario.id,
                                publicacion.usuario_id
                            )
                        );

                }

            } else {

                for (const imagen of publicacion.imagenes) {
                    imagen.comentarios = [];
                }

            }
        }

        res.render("index", {
            publicaciones,
            autenticado,
            usuario: req.usuario?.nombre ?? null,
            usuarioId: req.usuario?.id ?? null,
            rolId: req.usuario?.rol_id ?? null,
            motivosDenuncia,
            soloSeguidos,
            notificacionesNoLeidas,
            colecciones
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
        res.redirect("/");
    });
});

// Buscar publicaciones
app.get("/buscar", validarSesionWeb, async (req, res) => {

    try {

        const autenticado = !!req.usuario;

        function obtenerTexto(valor) {

            return typeof valor === "string"
                ? valor.trim()
                : "";

        }

        function validarFecha(fecha) {

            if (!fecha) {
                return true;
            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
                return false;
            }

            const fechaConvertida = new Date(
                `${fecha}T00:00:00Z`
            );

            return (
                !Number.isNaN(fechaConvertida.getTime()) &&
                fechaConvertida.toISOString().slice(0, 10) === fecha &&
                !fecha.startsWith("0000")
            );

        }

        const filtros = {
            texto: obtenerTexto(req.query.texto),
            etiqueta: obtenerTexto(req.query.etiqueta).toLowerCase(),
            autor: obtenerTexto(req.query.autor),
            copyright: obtenerTexto(req.query.copyright) || "todas",
            valoracionMinima: Number(
                obtenerTexto(req.query.valoracionMinima) || 0
            ),
            fechaDesde: obtenerTexto(req.query.fechaDesde),
            fechaHasta: obtenerTexto(req.query.fechaHasta),
            orden: obtenerTexto(req.query.orden) || "recientes"
        };

        if (
            filtros.texto.length > 255 ||
            filtros.etiqueta.length > 50 ||
            filtros.autor.length > 100
        ) {

            return res.status(400).send(
                "Los parámetros de búsqueda son demasiado largos"
            );

        }

        if (
            !["todas", "con", "sin"].includes(filtros.copyright)
        ) {

            return res.status(400).send(
                "Filtro de copyright inválido"
            );

        }

        if (
            !Number.isInteger(filtros.valoracionMinima) ||
            filtros.valoracionMinima < 0 ||
            filtros.valoracionMinima > 5
        ) {

            return res.status(400).send(
                "Valoración mínima inválida"
            );

        }

        if (
            !validarFecha(filtros.fechaDesde) ||
            !validarFecha(filtros.fechaHasta)
        ) {

            return res.status(400).send(
                "Fecha inválida"
            );

        }

        if (
            filtros.fechaDesde &&
            filtros.fechaHasta &&
            filtros.fechaDesde > filtros.fechaHasta
        ) {

            return res.status(400).send(
                "La fecha desde no puede ser posterior a la fecha hasta"
            );

        }

        if (
            !["recientes", "antiguas", "valoradas"].includes(filtros.orden)
        ) {

            return res.status(400).send(
                "Ordenamiento inválido"
            );

        }

        if (!autenticado) {

            filtros.copyright = "sin";

        }

        const publicaciones = await buscarPublicacionesAvanzada(
            filtros,
            !autenticado,
            req.usuario?.id ?? null
        );

        res.render("resultadosBusqueda", {
            publicaciones,
            filtros,
            etiqueta: filtros.etiqueta,
            autenticado,
            usuario: req.usuario?.nombre ?? null,
            usuarioId: req.usuario?.id ?? null
        });

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al buscar publicaciones"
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

app.get(
    "/perfiles/:id",
    validarSesionWeb,
    mostrarPerfil
);
// Servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});