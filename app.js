import express from "express";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import session from "express-session";
import multer from "multer";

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
import { obtenerUsuarioPorEmail } from "./src/models/usuariosModel.js";
import { obtenerComentariosPorImagen } from "./src/models/comentariosModel.js";
import { existeSeguimiento } from "./src/models/seguidoresModel.js";
import { obtenerMotivosDenuncia } from "./src/models/denunciasComentariosModel.js";
import { obtenerIdsFavoritos } from "./src/models/favoritosModel.js";
import { obtenerColecciones } from "./src/models/coleccionesModel.js";
import { mostrarPerfil, mostrarEditarPerfil, guardarPerfil } from "./src/controllers/perfilesController.js";
import { mostrarRegistro, registrarUsuarioPublico } from "./src/controllers/usuariosController.js";
import { cargarSesion, requiereAutenticacion } from "./src/middlewares/authMiddleware.js";
import { responderError, rutaNoEncontrada, manejarError } from "./src/middlewares/errorMiddleware.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;
const SESSION_SECRET = process.env.SESSION_SECRET;
const esProduccion = process.env.NODE_ENV === "production";

const uploadAvatar = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {

        const formatosPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!formatosPermitidos.includes(file.mimetype)) {

            return callback(
                new Error("Solo se permiten imágenes JPEG, PNG y WebP.")
            );

        }

        callback(null, true);

    }

});


function cargarAvatar(req, res, next) {

    uploadAvatar.single("foto_perfil")(req, res, error => {

        if (error) {

            const mensaje = error.code === "LIMIT_FILE_SIZE"
                ? "La fotografía no puede superar los 5 MB."
                : error.message;

            return res.status(400).render("editarPerfil", {
                perfil: {
                    ...req.usuario,
                    nombre: typeof req.body?.nombre === "string"
                        ? req.body.nombre
                        : req.usuario.nombre,
                    biografia: typeof req.body?.biografia === "string"
                        ? req.body.biografia
                        : req.usuario.biografia
                },
                tituloPagina: "Editar perfil",
                error: mensaje
            });

        }

        next();

    });

}

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET no está configurado correctamente");
}

// Pug
app.set("view engine", "pug");
app.set("views", "./src/views");
app.use(express.static("public"));
app.use("/vendor/bootstrap",
    express.static("node_modules/bootstrap/dist"));
app.use("/vendor/bootstrap-icons",
    express.static("node_modules/bootstrap-icons/font"));
app.use("/vendor/fonts/space-grotesk",
    express.static("node_modules/@fontsource/space-grotesk"));
app.use("/vendor/fonts/ibm-plex-mono",
    express.static("node_modules/@fontsource/ibm-plex-mono"));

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

app.use(cargarSesion);

app.use("/", denunciasRoutes);

app.use("/", interesesRoutes);

app.use("/", notificacionesRoutes);

app.use("/", favoritosRoutes);

app.use("/", coleccionesRoutes);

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
app.get("/", async (req, res) => {

    try {

        const autenticado = !!req.usuario;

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
            colecciones
        });

    } catch (error) {

        console.error("Error al cargar publicaciones:", error);

        return responderError(req, res, 500);

    }
});

// Mostrar formulario de inicio de sesión
app.get("/login", (req, res) => {

    if (req.usuario) {
        return res.redirect("/");
    }

    res.render("login", {
        registroExitoso: req.query.registro === "exitoso"
    });

});

// Limitar intentos de registro
const limitarRegistro = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    handler: (req, res) => {

        return responderError(
            req,
            res,
            429,
            "Demasiados intentos de registro. Intentá nuevamente en 15 minutos."
        );

    }
});

// Mostrar formulario de registro
app.get("/registro", mostrarRegistro);

// Procesar registro de nuevos usuarios
app.post(
    "/registro",
    limitarRegistro,
    registrarUsuarioPublico
);

// Cerrar sesión
app.get("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {

            console.error("Error al cerrar sesión:", error);

            return responderError(req, res, 500);
        }

        res.clearCookie("fotaza.sid");
        res.redirect("/");
    });
});

// Buscar publicaciones
app.get("/buscar", async (req, res) => {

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

            return responderError(
                req, res, 400,
                "Los parámetros de búsqueda son demasiado largos."
            );

        }

        if (
            !["todas", "con", "sin"].includes(filtros.copyright)
        ) {

            return responderError(
                req, res, 400,
                "Filtro de copyright inválido."
            );

        }

        if (
            !Number.isInteger(filtros.valoracionMinima) ||
            filtros.valoracionMinima < 0 ||
            filtros.valoracionMinima > 5
        ) {

            return responderError(
                req, res, 400,
                "Valoración mínima inválida."
            );

        }

        if (
            !validarFecha(filtros.fechaDesde) ||
            !validarFecha(filtros.fechaHasta)
        ) {

            return responderError(
                req, res, 400,
                "Fecha inválida."
            );

        }

        if (
            filtros.fechaDesde &&
            filtros.fechaHasta &&
            filtros.fechaDesde > filtros.fechaHasta
        ) {

            return responderError(
                req, res, 400,
                "La fecha desde no puede ser posterior a la fecha hasta."
            );

        }

        if (
            !["recientes", "antiguas", "valoradas"].includes(filtros.orden)
        ) {

            return responderError(
                req, res, 400,
                "Ordenamiento inválido."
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

        console.error("Error al buscar publicaciones:", error);

        return responderError(req, res, 500);

    }

});

// Procesar inicio de sesión
// Procesar inicio de sesión
const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    handler: (req, res) => {

        return responderError(
            req,
            res,
            429,
            "Demasiados intentos de inicio de sesión. Intentá nuevamente en 15 minutos."
        );

    }
});

app.post("/login", limitarLogin, async (req, res) => {

    try {

        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {

            return responderError(
                req, res, 400,
                "Debés ingresar el correo y la contraseña."
            );

        }

        if (Buffer.byteLength(password, "utf8") > 72) {

            return responderError(
                req, res, 401,
                "Correo o contraseña incorrectos."
            );

        }

        const usuario = await obtenerUsuarioPorEmail(
            email.trim()
        );

        if (!usuario) {

            return responderError(
                req, res, 401,
                "Correo o contraseña incorrectos."
            );

        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {

            return responderError(
                req, res, 401,
                "Correo o contraseña incorrectos."
            );

        }

        req.session.regenerate((error) => {

            if (error) {

                console.error("Error al regenerar sesión:", error);

                return responderError(req, res, 500);

            }

            req.session.usuarioId = usuario.id;
            req.session.nombre = usuario.nombre;
            req.session.rolId = usuario.rol_id;

            res.redirect("/");

        });

    } catch (error) {

        console.error("Error al iniciar sesión:", error);

        return responderError(req, res, 500);

    }

});

// Editar perfil personal
app.get(
    "/perfiles/editar",
    requiereAutenticacion,
    mostrarEditarPerfil
);

// Guardar cambios del perfil personal
app.post(
    "/perfiles/editar",
    requiereAutenticacion,
    cargarAvatar,
    guardarPerfil
);

// Mostrar perfil público
app.get(
    "/perfiles/:id",
    mostrarPerfil
);

// Gestionar rutas inexistentes
app.use(rutaNoEncontrada);

// Gestionar excepciones no controladas
app.use(manejarError);

// Servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});