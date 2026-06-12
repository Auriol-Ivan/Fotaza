import {
    obtenerComentarios,
    obtenerComentarioPorId,
    crearComentario,
    actualizarComentario,
    eliminarComentario,
} from "../models/comentariosModel.js";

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

        const comentario = {
            publicacion_id: req.body.publicacion_id,
            usuario_id: req.session.usuarioId,
            comentario: req.body.comentario
        };

        await crearComentario(comentario);

        res.redirect("/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear Comentario"
        });

    }

}

export async function obtenerComentario(req, res) {

    try {

        const Comentario = await obtenerComentarioPorId(
            req.params.id
        );

        if (!Comentario) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        res.json(Comentario);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener Comentario"
        });

    }

}

export async function modificarComentario(req, res) {

    try {

        const ComentarioActualizada =
            await actualizarComentario(
                req.params.id,
                req.body
            );

        if (!ComentarioActualizada) {

            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });

        }

        res.json(ComentarioActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar Comentario"
        });

    }

} export async function darDeBajaComentario(req, res) {

    try {

        const ComentarioEliminada =
            await eliminarComentario(req.params.id);

        if (!ComentarioEliminada) {

            return res.status(404).json({
                mensaje: "Comentario no encontrada"
            });

        }

        res.json({
            mensaje: "Comentario dada de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar Comentario"
        });

    }

}