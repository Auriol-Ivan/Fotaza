import {
    obtenerUsuarios,
    crearUsuario,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario,
} from "../models/usuariosModel.js";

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

export async function registrarUsuario(req, res) {

    try {

        const nuevoUsuario = await crearUsuario(req.body);

        res.status(201).json(nuevoUsuario);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear usuario"
        });

    }

}

export async function obtenerUsuario(req, res) {

    try {

        const usuario = await obtenerUsuarioPorId(
            req.params.id
        );

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        res.json(usuario);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener usuario"
        });

    }

}

export async function modificarUsuario(req, res) {

    try {

        const usuarioActualizado =
            await actualizarUsuario(
                req.params.id,
                req.body
            );

        if (!usuarioActualizado) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        res.json(usuarioActualizado);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar usuario"
        });

    }

}export async function darDeBajaUsuario(req, res) {

    try {

        const usuarioEliminado =
            await eliminarUsuario(req.params.id);

        if (!usuarioEliminado) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        res.json({
            mensaje: "Usuario dado de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar usuario"
        });

    }

}