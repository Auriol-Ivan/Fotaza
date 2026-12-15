import {
    obtenerMotivosDenuncia,
    crearDenunciaComentario,
    obtenerDenunciasComentariosPorPropietario,
    aceptarDenunciaComentario,
    desestimarDenunciaComentario
} from "../models/denunciasComentariosModel.js";

import {
    obtenerComentarioPorId
} from "../models/comentariosModel.js";

import {
    obtenerImagenPorId
} from "../models/imagenesModel.js";

function validarId(id) {

    return (
        typeof id === "number" ||
        typeof id === "string"
    ) &&
        Number.isInteger(Number(id)) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

export async function listarMotivosDenuncia(req, res) {

    try {

        const motivos = await obtenerMotivosDenuncia();

        res.json(motivos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener los motivos de denuncia"
        });

    }

}

export async function registrarDenunciaComentario(req, res) {

    try {

        const {
            comentario_id,
            motivo_id,
            justificacion
        } = req.body ?? {};

        if (!validarId(comentario_id)) {
            return res.status(400).json({
                mensaje: "ID de comentario inválido"
            });
        }

        if (!validarId(motivo_id)) {
            return res.status(400).json({
                mensaje: "Motivo de denuncia inválido"
            });
        }

        if (
            typeof justificacion !== "string" ||
            !justificacion.trim() ||
            [...justificacion.trim()].length > 1000
        ) {
            return res.status(400).json({
                mensaje: "La justificación debe contener entre 1 y 1000 caracteres"
            });
        }

        const comentario = await obtenerComentarioPorId(
            Number(comentario_id)
        );

        if (!comentario) {
            return res.status(404).json({
                mensaje: "Comentario no encontrado"
            });
        }

        if (comentario.usuario_id === req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés denunciar tus propios comentarios"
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

        if (comentario.usuario_id === imagen.usuario_id) {
            return res.status(403).json({
                mensaje: "No podés denunciar comentarios del autor de la publicación"
            });
        }

        const motivos = await obtenerMotivosDenuncia();

        const motivoValido = motivos.some(
            motivo => motivo.id === Number(motivo_id)
        );

        if (!motivoValido) {
            return res.status(400).json({
                mensaje: "El motivo de denuncia no existe"
            });
        }

        const denuncia = await crearDenunciaComentario(
            Number(comentario_id),
            req.usuario.id,
            Number(motivo_id),
            justificacion.trim()
        );

        if (!denuncia) {
            return res.status(409).json({
                mensaje: "La denuncia ya existe o el comentario dejó de estar disponible"
            });
        }

        return res.redirect(303, "/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al denunciar el comentario"
        });

    }

}
export async function mostrarDenunciasComentarios(req, res) {

    try {

        const denuncias =
            await obtenerDenunciasComentariosPorPropietario(
                req.usuario.id
            );

        res.render("denunciasComentarios", {
            denuncias,
            usuario: req.usuario.nombre
        });

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al obtener las denuncias de comentarios"
        );

    }

}

export async function aceptarDenuncia(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de denuncia inválido"
            });
        }

        const resultado = await aceptarDenunciaComentario(
            Number(req.params.id),
            req.usuario.id
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: "Denuncia no disponible o sin permisos para resolverla"
            });
        }

        return res.redirect(303, "/denuncias-comentarios");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al aceptar la denuncia"
        });

    }

}

export async function desestimarDenuncia(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de denuncia inválido"
            });
        }

        const resultado = await desestimarDenunciaComentario(
            Number(req.params.id),
            req.usuario.id
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: "Denuncia no disponible o sin permisos para resolverla"
            });
        }

        return res.redirect(303, "/denuncias-comentarios");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al desestimar la denuncia"
        });

    }

}