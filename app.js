import express from "express";
import dotenv from "dotenv";
import { obtenerUsuarios } from "./src/models/usuariosModel.js";
import usuariosRoutes from "./src/routes/usuariosRoutes.js";
import publicacionesRoutes from "./src/routes/publicacionesRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//ruta
app.use("/usuarios", usuariosRoutes);
app.use("/publicaciones", publicacionesRoutes);

//servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
