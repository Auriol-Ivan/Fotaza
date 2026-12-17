import { responderError } from "../middlewares/errorMiddleware.js";

import {
    obtenerValoraciones,
    obtenerValoracionPorId,
    crearValoracion,
    actualizarValoracion,
    eliminarValoracion,
    obtenerValoracionPorUsuarioEImagen
} from "../models/valoracionesModel.js";

import {
    obtenerImagenPorId
} from "../models/imagenesModel.js";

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


function validarPuntuacion(puntuacion) {

    return (
        (typeof puntuacion === "number" ||
         typeof puntuacion === "string") &&
        Number.isInteger(Number(puntuacion)) &&
        Number(puntuacion) >= 1 &&
        Number(puntuacion) <= 5
    );

}


export async function listarValoraciones(req, res) {

    try {

        const valoraciones = await obtenerValoraciones();

        res.json(valoraciones);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener valoraciones"
        });

    }

}


export async function registrarValoracion(req, res) {

    try {

        const { imagen_id, puntuacion } = req.body ?? {};

        if (!validarId(imagen_id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de imagen inválido" })
                : responderError(req, res, 400, "ID de imagen inválido");

        }

        if (!validarPuntuacion(puntuacion)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "La puntuación debe ser un número entero entre 1 y 5" })
                : responderError(req, res, 400, "La puntuación debe ser un número entero entre 1 y 5");

        }

        const imagen = await obtenerImagenPorId(
            Number(imagen_id)
        );

        if (!imagen) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Imagen no encontrada" })
                : responderError(req, res, 404, "Imagen no encontrada");

        }

        if (imagen.usuario_id === req.usuario.id) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(403).json({ mensaje: "No podés valorar imágenes propias" })
                : responderError(req, res, 403, "No podés valorar imágenes propias");

        }

        // Comprobar si el usuario ya había valorado la imagen
        const valoracionExistente =
            await obtenerValoracionPorUsuarioEImagen(
                req.usuario.id,
                Number(imagen_id)
            );

        const valoracion = await crearValoracion(
            {
                imagen_id: Number(imagen_id),
                puntuacion: Number(puntuacion)
            },
            req.usuario.id
        );

        if (!valoracion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "No se pudo registrar la valoración" })
                : responderError(req, res, 404, "No se pudo registrar la valoración");

        }

        // Notificar únicamente si es una valoración nueva
        if (!valoracionExistente) {

            await crearNotificacion(
                imagen.usuario_id,
                req.usuario.id,
                "valoracion",
                `Valoró una de tus imágenes con ${Number(puntuacion)}/5.`
            );

        }

        return res.redirect("/");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al registrar valoración" })
                : responderError(req, res, 500, "Error al registrar valoración");

    }

}


export async function obtenerValoracion(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de valoración inválido"
            });

        }

        const valoracion = await obtenerValoracionPorId(
            Number(req.params.id)
        );

        if (!valoracion) {

            return res.status(404).json({
                mensaje: "Valoración no encontrada"
            });

        }

        res.json(valoracion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener valoración"
        });

    }

}


export async function modificarValoracion(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de valoración inválido"
            });

        }

        const id = Number(req.params.id);

        const valoracion = await obtenerValoracionPorId(id);

        if (!valoracion) {

            return res.status(404).json({
                mensaje: "Valoración no encontrada"
            });

        }

        if (valoracion.usuario_id !== req.usuario.id) {

            return res.status(403).json({
                mensaje: "No podés modificar valoraciones ajenas"
            });

        }

        const imagen = await obtenerImagenPorId(
            valoracion.imagen_id
        );

        if (!imagen) {

            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });

        }

        if (imagen.usuario_id === req.usuario.id) {

            return res.status(403).json({
                mensaje: "No podés valorar imágenes propias"
            });

        }

        const puntuacion = req.body?.puntuacion;

        if (!validarPuntuacion(puntuacion)) {

            return res.status(400).json({
                mensaje: "La puntuación debe ser un número entero entre 1 y 5"
            });

        }

        const valoracionActualizada = await actualizarValoracion(
            id,
            {
                puntuacion: Number(puntuacion)
            },
            req.usuario.id
        );

        if (!valoracionActualizada) {

            return res.status(404).json({
                mensaje: "Valoración no encontrada"
            });

        }

        res.json(valoracionActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar valoración"
        });

    }

}


export async function borrarValoracion(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de valoración inválido"
            });

        }

        const id = Number(req.params.id);

        const valoracion = await obtenerValoracionPorId(id);

        if (!valoracion) {

            return res.status(404).json({
                mensaje: "Valoración no encontrada"
            });

        }

        if (valoracion.usuario_id !== req.usuario.id) {

            return res.status(403).json({
                mensaje: "No podés eliminar valoraciones ajenas"
            });

        }

        const valoracionEliminada = await eliminarValoracion(
            id,
            req.usuario.id
        );

        if (!valoracionEliminada) {

            return res.status(404).json({
                mensaje: "Valoración no encontrada"
            });

        }

        res.json({
            mensaje: "Valoración eliminada correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar valoración"
        });

    }

}