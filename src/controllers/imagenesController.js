import { responderError } from "../middlewares/errorMiddleware.js";

import {
    obtenerImagenes,
    obtenerImagenPorId,
    crearImagen,
    actualizarImagen,
    eliminarImagen,
    actualizarEstadoComentarios
} from "../models/imagenesModel.js";

import {
    obtenerPublicacionPorId
} from "../models/publicacionesModel.js";

import { prepararImagenVisible } from "../services/imagenesService.js";

function validarId(id) {
    return (
        typeof id === "number" ||
        typeof id === "string"
    ) &&
        Number.isInteger(Number(id)) &&
        Number(id) > 0 &&
        Number(id) <= 2147483647;
}

function validarDatosImagen(imagen) {

    if (
        typeof imagen.imagen_base64 !== "string" ||
        !imagen.imagen_base64.trim()
    ) {
        return "La imagen es obligatoria";
    }

    if (!validarId(imagen.orden)) {
        return "El orden debe ser un número entero positivo";
    }

    return null;
}

export async function listarImagenes(req, res) {

    try {

        const imagenes = await obtenerImagenes();

        const imagenesVisibles = [];

        for (const imagen of imagenes) {

            imagenesVisibles.push(
                await prepararImagenVisible(imagen)
            );

        }

        res.json(imagenesVisibles);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener imágenes"
        });

    }

}

export async function registrarImagen(req, res) {

    try {

        const {
            publicacion_id,
            imagen_base64,
            orden
        } = req.body;

        if (!validarId(publicacion_id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion =
            await obtenerPublicacionPorId(
                Number(publicacion_id)
            );

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés agregar imágenes a publicaciones ajenas"
            });
        }

        const errorValidacion = validarDatosImagen({
            imagen_base64,
            orden
        });

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const nuevaImagen = await crearImagen(
            {
                publicacion_id: Number(publicacion_id),
                imagen_base64,
                orden: Number(orden)
            },
            req.usuario.id
        );

        if (!nuevaImagen) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        res.status(201).json(nuevaImagen);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear imagen"
        });

    }

}

export async function obtenerImagen(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de imagen inválido"
            });
        }

        const imagen = await obtenerImagenPorId(
            Number(req.params.id)
        );

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        const imagenVisible =
            await prepararImagenVisible(imagen);

        res.json(imagenVisible);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener imagen"
        });

    }

}

export async function modificarImagen(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de imagen inválido"
            });
        }

        const id = Number(req.params.id);

        const imagen = await obtenerImagenPorId(id);

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        if (imagen.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés modificar imágenes ajenas"
            });
        }

        const { imagen_base64, orden } = req.body;

        const errorValidacion = validarDatosImagen({
            imagen_base64,
            orden
        });

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        const imagenActualizada =
            await actualizarImagen(
                id,
                {
                    imagen_base64,
                    orden: Number(orden)
                },
                req.usuario.id
            );

        if (!imagenActualizada) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        res.json(imagenActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar imagen"
        });

    }

}

export async function darDeBajaImagen(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "ID de imagen inválido"
            });
        }

        const id = Number(req.params.id);

        const imagen = await obtenerImagenPorId(id);

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        if (imagen.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés eliminar imágenes ajenas"
            });
        }

        const imagenEliminada =
            await eliminarImagen(
                id,
                req.usuario.id
            );

        if (!imagenEliminada) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        res.json({
            mensaje: "Imagen dada de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar imagen"
        });

    }

}

export async function cambiarEstadoComentarios(req, res) {

    try {

        if (!validarId(req.params.id)) {
            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de imagen inválido" })
                : responderError(req, res, 400, "ID de imagen inválido");
        }

        const id = Number(req.params.id);

        const estado = req.body?.comentarios_cerrados;

        if (
            estado !== "true" &&
            estado !== "false" &&
            estado !== true &&
            estado !== false
        ) {
            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "Estado de comentarios inválido" })
                : responderError(req, res, 400, "Estado de comentarios inválido");
        }

        const comentariosCerrados =
            estado === true || estado === "true";

        const imagen = await obtenerImagenPorId(id);

        if (!imagen) {
            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Imagen no encontrada" })
                : responderError(req, res, 404, "Imagen no encontrada");
        }

        if (imagen.usuario_id !== req.usuario.id) {
            return (req.accepts(["html", "json"]) === "json")
                ? res.status(403).json({ mensaje: "No podés cambiar el estado de comentarios de imágenes ajenas" })
                : responderError(req, res, 403, "No podés cambiar el estado de comentarios de imágenes ajenas");
        }

        const imagenActualizada =
            await actualizarEstadoComentarios(
                id,
                comentariosCerrados,
                req.usuario.id
            );

        if (!imagenActualizada) {
            return (req.accepts(["html", "json"]) === "json")
                ? res.status(409).json({ mensaje: "No se pudo actualizar el estado de los comentarios" })
                : responderError(req, res, 409, "No se pudo actualizar el estado de los comentarios");
        }

        return res.redirect(303, "/");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al cambiar el estado de los comentarios" })
                : responderError(req, res, 500, "Error al cambiar el estado de los comentarios");

    }

}