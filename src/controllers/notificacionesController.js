import { responderError } from "../middlewares/errorMiddleware.js";

import {
    obtenerNotificaciones,
    marcarNotificacionComoLeida,
    marcarTodasComoLeidas
} from "../models/notificacionesModel.js";


function validarId(valor) {

    if (
        typeof valor !== "string" &&
        typeof valor !== "number"
    ) {
        return false;
    }

    const id = Number(valor);

    return Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647;

}


export async function mostrarNotificaciones(req, res) {

    try {

        const notificaciones = await obtenerNotificaciones(
            req.usuario.id
        );

        return res.render("notificaciones", {
            notificaciones,
            usuario: req.usuario.nombre,
            usuarioId: req.usuario.id
        });

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al obtener las notificaciones" })
                : responderError(req, res, 500, "Error al obtener las notificaciones");

    }

}


export async function marcarComoLeida(req, res) {

    try {

        const { id } = req.params;

        if (!validarId(id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de notificación inválido" })
                : responderError(req, res, 400, "ID de notificación inválido");

        }

        const notificacion = await marcarNotificacionComoLeida(
            Number(id),
            req.usuario.id
        );

        if (!notificacion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Notificación no encontrada" })
                : responderError(req, res, 404, "Notificación no encontrada");

        }

        return res.redirect(303, "/notificaciones");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al marcar la notificación como leída" })
                : responderError(req, res, 500, "Error al marcar la notificación como leída");

    }

}


export async function marcarTodasLeidas(req, res) {

    try {

        await marcarTodasComoLeidas(
            req.usuario.id
        );

        return res.redirect(303, "/notificaciones");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al marcar las notificaciones como leídas" })
                : responderError(req, res, 500, "Error al marcar las notificaciones como leídas");

    }

}