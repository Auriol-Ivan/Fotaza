import { obtenerUsuarios } from "../models/usuariosModel.js";

export async function listarUsuarios(req, res) {
    try {
        const usuarios = await obtenerUsuarios();

        res.json(usuarios);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener usuarios"
        });
    }
}