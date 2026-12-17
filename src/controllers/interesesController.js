import {
    crearInteres,
    obtenerInteresPorUsuarioEImagen,
    obtenerConversaciones,
    obtenerConversacionPorId
} from "../models/interesesModel.js";

import {
    obtenerMensajesPorInteres,
    crearMensaje,
    marcarMensajesComoLeidos
} from "../models/mensajesModel.js";

import {
    obtenerImagenPorId
} from "../models/imagenesModel.js";

import {
    crearNotificacion
} from "../models/notificacionesModel.js";

function validarId(valor) {
    if (typeof valor !== "string" && typeof valor !== "number") {
        return false;
    }

    const id = Number(valor);

    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

export async function registrarInteres(req, res) {
    try {
        const { imagen_id } = req.body;
        const usuarioId = req.usuario.id;

        if (!validarId(imagen_id)) {
            return res.status(400).json({
                mensaje: "Imagen inválida"
            });
        }

        const imagenId = Number(imagen_id);
        const imagen = await obtenerImagenPorId(imagenId);

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        if (imagen.usuario_id === usuarioId) {
            return res.status(403).json({
                mensaje: "No podés marcar interés en tus propias imágenes"
            });
        }

        let interes = await crearInteres(imagenId, usuarioId);

        if (interes) {
            await crearNotificacion(
                imagen.usuario_id,
                usuarioId,
                "interes",
                "Está interesado en adquirir una de tus imágenes."
            );
        } else {
            interes = await obtenerInteresPorUsuarioEImagen(
                usuarioId,
                imagenId
            );
        }

        if (!interes) {
            return res.status(409).json({
                mensaje: "No se pudo registrar el interés"
            });
        }

        return res.redirect(303, `/conversaciones/${interes.id}`);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error al registrar el interés"
        });
    }
}

export async function mostrarConversaciones(req, res) {
    try {
        const conversaciones = await obtenerConversaciones(
            req.usuario.id
        );

        return res.render("conversaciones", {
            conversaciones,
            usuario: req.usuario.nombre,
            usuarioId: req.usuario.id
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error al obtener las conversaciones"
        });
    }
}

export async function mostrarConversacion(req, res) {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "Conversación inválida"
            });
        }

        const interesId = Number(req.params.id);
        const usuarioId = req.usuario.id;

        const conversacion = await obtenerConversacionPorId(
            interesId,
            usuarioId
        );

        if (!conversacion) {
            return res.status(404).json({
                mensaje: "Conversación no encontrada"
            });
        }

        const mensajes = await obtenerMensajesPorInteres(
            interesId,
            usuarioId
        );

        await marcarMensajesComoLeidos(interesId, usuarioId);

        return res.render("conversacion", {
            conversacion,
            mensajes,
            usuario: req.usuario.nombre,
            usuarioId
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error al obtener la conversación"
        });
    }
}

export async function enviarMensaje(req, res) {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "Conversación inválida"
            });
        }

        const interesId = Number(req.params.id);
        const usuarioId = req.usuario.id;

        const contenido = typeof req.body.contenido === "string"
            ? req.body.contenido.trim()
            : "";

        if (!contenido || [...contenido].length > 2000) {
            return res.status(400).json({
                mensaje: "El mensaje debe contener entre 1 y 2000 caracteres"
            });
        }

        const conversacion = await obtenerConversacionPorId(
            interesId,
            usuarioId
        );

        if (!conversacion) {
            return res.status(404).json({
                mensaje: "Conversación no encontrada"
            });
        }

        const mensaje = await crearMensaje(
            interesId,
            usuarioId,
            contenido
        );

        if (!mensaje) {
            return res.status(409).json({
                mensaje: "No se pudo enviar el mensaje"
            });
        }

        return res.redirect(303, `/conversaciones/${interesId}`);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            mensaje: "Error al enviar el mensaje"
        });
    }
}