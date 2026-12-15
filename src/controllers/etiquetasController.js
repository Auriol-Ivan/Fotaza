
import {
    obtenerEtiquetas,
    crearEtiqueta,
    obtenerEtiquetaPorId,
    agregarEtiquetaAPublicacion,
    existeAsociacionEtiqueta
} from "../models/etiquetasModel.js";

import {
    obtenerPublicacionPorId
} from "../models/publicacionesModel.js";

function validarId(id) {

    if (typeof id !== "number" && typeof id !== "string") {
        return false;
    }

    return Number.isInteger(Number(id))
        && Number(id) > 0
        && Number(id) <= 2147483647;
}

export async function registrarEtiqueta(req, res) {

    try {

        const { nombre } = req.body ?? {};

        if (typeof nombre !== "string") {
            return res.status(400).json({
                mensaje: "El nombre de la etiqueta debe ser un texto"
            });
        }

        const nombreNormalizado = nombre.trim().toLowerCase();

        if (!nombreNormalizado) {
            return res.status(400).json({
                mensaje: "El nombre de la etiqueta no puede estar vacío"
            });
        }

        if ([...nombreNormalizado].length > 50) {
            return res.status(400).json({
                mensaje: "El nombre de la etiqueta no puede superar los 50 caracteres"
            });
        }

        const etiqueta = await crearEtiqueta({
            nombre: nombreNormalizado
        });

        res.status(200).json(etiqueta);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear etiqueta"
        });

    }

}

export async function listarEtiquetas(req, res) {

    try {

        const etiquetas = await obtenerEtiquetas();

        res.json(etiquetas);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener etiquetas"
        });

    }

}

export async function asociarEtiqueta(req, res) {

    try {

        const {
            publicacion_id,
            etiqueta_id
        } = req.body ?? {};

        if (!validarId(publicacion_id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        if (!validarId(etiqueta_id)) {
            return res.status(400).json({
                mensaje: "ID de etiqueta inválido"
            });
        }

        const publicacionId = Number(publicacion_id);
        const etiquetaId = Number(etiqueta_id);

        const publicacion =
            await obtenerPublicacionPorId(publicacionId);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés asociar etiquetas a publicaciones ajenas"
            });
        }

        const etiqueta =
            await obtenerEtiquetaPorId(etiquetaId);

        if (!etiqueta) {
            return res.status(404).json({
                mensaje: "Etiqueta no encontrada"
            });
        }

        const relacion =
            await agregarEtiquetaAPublicacion(
                publicacionId,
                etiquetaId,
                req.usuario.id
            );

        if (relacion) {
            return res.status(201).json(relacion);
        }

        const relacionExistente =
            await existeAsociacionEtiqueta(
                publicacionId,
                etiquetaId,
                req.usuario.id
            );

        if (relacionExistente) {
            return res.status(200).json({
                mensaje: "La etiqueta ya está asociada a la publicación"
            });
        }

        return res.status(409).json({
            mensaje: "No se pudo asociar la etiqueta a la publicación"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al asociar etiqueta"
        });

    }

}
