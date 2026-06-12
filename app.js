import express from "express";
import dotenv from "dotenv";
import { obtenerUsuarios } from "./src/models/usuariosModel.js";
import usuariosRoutes from "./src/routes/usuariosRoutes.js";
import publicacionesRoutes from "./src/routes/publicacionesRoutes.js";
import imagenesRoutes from "./src/routes/imagenesRoutes.js";
import comentariosRoutes from "./src/routes/comentariosRoutes.js";
import seguidoresRoutes from "./src/routes/seguidoresRoutes.js";
import valoracionesRoutes from "./src/routes/valoracionesRoutes.js";
import etiquetasRoutes from "./src/routes/etiquetasRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//ruta
app.use("/usuarios", usuariosRoutes);
app.use("/publicaciones", publicacionesRoutes);
app.use("/imagenes", imagenesRoutes);
app.use("/comentarios", comentariosRoutes);
app.use("/seguidores", seguidoresRoutes);
app.use("/valoraciones", valoracionesRoutes);
app.use("/etiquetas", etiquetasRoutes);

//servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
