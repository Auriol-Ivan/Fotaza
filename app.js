import express from "express";
import dotenv from "dotenv";
import { obtenerUsuarios } from "./src/models/usuarioModel.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//ruta
app.get("/", async (req, res) => {
    const usuarios = await obtenerUsuarios();
    res.json(usuarios);
});


//servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto ${PORT}`);
});
