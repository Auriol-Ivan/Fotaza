import { responderError } from "../middlewares/errorMiddleware.js";


import {
    seguirUsuario,
    obtenerSeguidores,
    obtenerSeguidos,
    dejarDeSeguir,
    existeSeguimiento
} from "../models/seguidoresModel.js";

import {
    obtenerUsuarioPorId
} from "../models/usuariosModel.js";

import {
    crearNotificacion
} from "../models/notificacionesModel.js";

function validarId(id) {

    return (
        (typeof id === "number" || typeof id === "string") &&
        Number.isInteger(Number(id)) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647
    );

}

export async function seguir(req, res) {

    try {

        const seguidor_id = req.usuario.id;

        const { seguido_id, accion } = req.body ?? {};

        if (!validarId(seguido_id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de usuario inválido" })
                : responderError(req, res, 400, "ID de usuario inválido");

        }

        const seguidoId = Number(seguido_id);

        const destino = req.body.origen === "perfil"
            ? `/perfiles/${seguidoId}`
            : "/";

        if (
            accion !== undefined &&
            accion !== "seguir" &&
            accion !== "dejar"
        ) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "Acción inválida" })
                : responderError(req, res, 400, "Acción inválida");

        }

        if (seguidor_id === seguidoId) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "No podés seguirte a vos mismo" })
                : responderError(req, res, 400, "No podés seguirte a vos mismo");

        }

        if (accion === "dejar") {

            const resultado = await dejarDeSeguir(
                seguidor_id,
                seguidoId
            );

            if (!resultado) {

                return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Seguimiento no encontrado" })
                : responderError(req, res, 404, "Seguimiento no encontrado");

            }

            return res.redirect(destino);

        }

        const usuarioSeguido = await obtenerUsuarioPorId(
            seguidoId
        );

        if (!usuarioSeguido) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Usuario no encontrado" })
                : responderError(req, res, 404, "Usuario no encontrado");

        }

        const resultado = await seguirUsuario(
            seguidor_id,
            seguidoId
        );

        if (!resultado) {

            const seguimiento = await existeSeguimiento(
                seguidor_id,
                seguidoId
            );

            if (seguimiento) {

                return res.redirect(destino);

            }

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "No se pudo registrar el seguimiento" })
                : responderError(req, res, 404, "No se pudo registrar el seguimiento");

        }

        // Notificar al usuario sobre su nuevo seguidor
        await crearNotificacion(
            seguidoId,
            seguidor_id,
            "seguidor",
            "Comenzó a seguirte."
        );

        return res.redirect(destino);

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al procesar seguimiento" })
                : responderError(req, res, 500, "Error al procesar seguimiento");

    }

}

export async function listarSeguidores(req, res) {

    try {

        const id = req.params.id;

        if (!validarId(id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const usuario = await obtenerUsuarioPorId(id);

        if (!usuario) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        const seguidores = await obtenerSeguidores(id);

        res.json(seguidores);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener seguidores"
        });

    }

}

export async function listarSeguidos(req, res) {

    try {

        const id = req.params.id;

        if (!validarId(id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const usuario = await obtenerUsuarioPorId(id);

        if (!usuario) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        const seguidos = await obtenerSeguidos(id);

        res.json(seguidos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener seguidos"
        });

    }

}

export async function dejarDeSeguirUsuario(req, res) {

    try {

        const seguidor_id = req.usuario.id;

        const { seguido_id } = req.body ?? {};

        if (!validarId(seguido_id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const resultado = await dejarDeSeguir(
            seguidor_id,
            Number(seguido_id)
        );

        if (!resultado) {

            return res.status(404).json({
                mensaje: "Seguimiento no encontrado"
            });

        }

        res.json({
            mensaje: "Dejó de seguir correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al dejar de seguir"
        });

    }

}
