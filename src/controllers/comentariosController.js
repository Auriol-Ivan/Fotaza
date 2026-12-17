import {
    obtenerComentarios,
    obtenerComentarioPorId,
    crearComentario,
    actualizarComentario,
    eliminarComentario
} from "../models/comentariosModel.js";

import {
    obtenerImagenPorId
} from "../models/imagenesModel.js";

import {
    crearNotificacion
} from "../models/notificacionesModel.js";

function validarId(id) {
    return (
        typeof id === "number" ||
        typeof id === "string"
    ) &&
        Number.isInteger(Number(id)) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

function validarTextoComentario(comentario) {

    if (
        typeof comentario !== "string" ||
        !comentario.trim()
    ) {
        return "El comentario es obligatorio";
    }

    if (comentario.trim().length > 1000) {
        return "El comentario no puede superar los 1000 caracteres";
    }

    return null;
}

export async function listarComentarios(req, res) {

    try {

        const comentarios = await obtenerComentarios();

        res.json(comentarios);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener comentarios"
        });

    }

}

export async function registrarComentario(req, res) {

    try {

        const {
            imagen_id,
            comentario
        } = req.body ?? {};

        if (!validarId(imagen_id)) {
            return res.status(400).json({
                mensaje: "ID de imagen inválido"
            });
        }

        const errorValidacion =
            validarTextoComentario(comentario);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const imagen =
            await obtenerImagenPorId(
                Number(imagen_id)
            );

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        if (imagen.comentarios_cerrados) {
            return res.status(403).json({
                mensaje: "Los comentarios de esta imagen están cerrados"
            });
        }

        const nuevoComentario = await crearComentario(
            {
                imagen_id: Number(imagen_id),
                comentario: comentario.trim()
            },
            req.usuario.id
        );

        if (!nuevoComentario) {
            return res.status(409).json({
                mensaje: "La imagen ya no admite comentarios"
            });
        }

        // Generar notificación al autor de la imagen
        if (imagen.usuario_id !== req.usuario.id) {
            await crearNotificacion(
                imagen.usuario_id,
                req.usuario.id,
                "comentario",
                "Comentó una de tus imágenes."
            );
        }

        return res.redirect("/");

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            mensaje: "Error al crear comentario"
        });

    }

}

export async function obtenerComentario(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de comentario inválido"
            });
        }

        const comentario = await obtenerComentarioPorId(
            Number(req.params.id)
        );

        if (!comentario) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        res.json(comentario);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener comentario"
        });

    }

}

export async function modificarComentario(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de comentario inválido"
            });
        }

        const id = Number(req.params.id);

        const comentario =
            await obtenerComentarioPorId(id);

        if (!comentario) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        if (comentario.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés modificar comentarios ajenos"
            });
        }

        const imagen = await obtenerImagenPorId(
            comentario.imagen_id
        );

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        if (imagen.comentarios_cerrados) {
            return res.status(403).json({
                mensaje: "Los comentarios de esta imagen están cerrados"
            });
        }

        const textoComentario = req.body?.comentario;

        const errorValidacion =
            validarTextoComentario(textoComentario);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const comentarioActualizado =
            await actualizarComentario(
                id,
                {
                    comentario: textoComentario.trim()
                },
                req.usuario.id
            );

        if (!comentarioActualizado) {
            return res.status(409).json({
                mensaje: "El comentario ya no puede modificarse"
            });
        }

        if (req.method === "POST") {
            return res.redirect(303, "/");
        }

        res.json(comentarioActualizado);
    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar comentario"
        });

    }

}

export async function darDeBajaComentario(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de comentario inválido"
            });
        }

        const id = Number(req.params.id);

        const comentario =
            await obtenerComentarioPorId(id);

        if (!comentario) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        if (comentario.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés eliminar comentarios ajenos"
            });
        }

        const comentarioEliminado =
            await eliminarComentario(
                id,
                req.usuario.id
            );

        if (!comentarioEliminado) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        if (req.method === "POST") {
            return res.redirect(303, "/");
        }

        res.json({
            mensaje: "Comentario dado de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar comentario"
        });

    }

}