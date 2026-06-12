import express from "express";
import dotenv from "dotenv";
import usuariosRoutes from "./src/routes/usuariosRoutes.js";
import publicacionesRoutes from "./src/routes/publicacionesRoutes.js";
import imagenesRoutes from "./src/routes/imagenesRoutes.js";
import comentariosRoutes from "./src/routes/comentariosRoutes.js";
import seguidoresRoutes from "./src/routes/seguidoresRoutes.js";
import valoracionesRoutes from "./src/routes/valoracionesRoutes.js";
import etiquetasRoutes from "./src/routes/etiquetasRoutes.js";
import { obtenerPublicaciones } from "./src/models/publicacionesModel.js";
import { obtenerUsuarioPorEmail } from "./src/models/usuariosModel.js";
import session from "express-session";
import { buscarPorEtiqueta } from "./src/models/publicacionesModel.js";
import { obtenerComentariosPorPublicacion} from "./src/models/comentariosModel.js";
import { existeSeguimiento} from "./src/models/seguidoresModel.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//pug
app.set("view engine", "pug");
app.set("views", "./src/views");

//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
    session({
        secret: "fotaza-secreto",
        resave: false,
        saveUninitialized: false
    })
);

//ruta
app.use("/usuarios", usuariosRoutes);
app.use("/publicaciones", publicacionesRoutes);
app.use("/imagenes", imagenesRoutes);
app.use("/comentarios", comentariosRoutes);
app.use("/seguidores", seguidoresRoutes);
app.use("/valoraciones", valoracionesRoutes);
app.use("/etiquetas", etiquetasRoutes);

app.get("/", async (req, res) => {
    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }
    const publicaciones =
        await obtenerPublicaciones();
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

app.get("/login", (req, res) => {
    res.render("login");
});

app.get("/logout", (req, res) => {

    req.session.destroy(() => {
        res.redirect("/login");
    });

});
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

app.post("/login", async (req, res) => {
    const usuario =
        await obtenerUsuarioPorEmail(
            req.body.email
        );
    if (!usuario) {
        return res.send(
            "Usuario no encontrado"
        );
    }
    if (
        usuario.password !==
        req.body.password
    ) {
        return res.send(
            "Contraseña incorrecta"
        );
    }
    req.session.usuarioId = usuario.id;
    req.session.nombre = usuario.nombre;
    res.redirect("/");
});

//servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
