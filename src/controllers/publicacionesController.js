import {
    obtenerPublicaciones,
    obtenerPublicacionPorId,
    crearPublicacion,
    actualizarPublicacion,
    eliminarPublicacion,
    buscarPorEtiqueta,
} from "../models/publicacionesModel.js";
import { crearImagen }
    from "../models/imagenesModel.js";
import {
    obtenerEtiquetaPorNombre,
    crearEtiqueta,
    agregarEtiquetaAPublicacion
} from "../models/etiquetasModel.js";
import fs from "fs";

function validarId(id) {
    return Number.isSafeInteger(Number(id))
        && Number(id) > 0;
}

export async function listarPublicaciones(req, res) {
    try {
        const publicaciones = await obtenerPublicaciones();

        res.json(publicaciones);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener publicaciones"
        });
    }
}

export async function registrarPublicacion(req, res) {

    try {

        if (!req.file) {
            return res.status(400).send(
                "Debe seleccionar una imagen"
            );
        }

        const publicacion = {
            usuario_id: req.usuario.id,
            titulo: req.body.titulo,
            descripcion: req.body.descripcion
        };

        const nuevaPublicacion =
            await crearPublicacion(publicacion);

        const etiquetas =
            req.body.etiquetas
                ?.split(",")
                .map(e => e.trim())
                .filter(e => e.length > 0);

        const imagenBuffer =
            fs.readFileSync(req.file.path);

        const imagenBase64 =
            `data:${req.file.mimetype};base64,` +
            imagenBuffer.toString("base64");

        const nuevaImagen = await crearImagen(
            {
                publicacion_id: nuevaPublicacion.id,
                imagen_base64: imagenBase64,
                orden: 1
            },
            req.usuario.id
        );

        if (!nuevaImagen) {
            throw new Error(
                "No se pudo asociar la imagen a la publicación"
            );
        }

        for (const nombreEtiqueta of etiquetas || []) {

            let etiqueta =
                await obtenerEtiquetaPorNombre(
                    nombreEtiqueta
                );

            if (!etiqueta) {

                etiqueta =
                    await crearEtiqueta({
                        nombre: nombreEtiqueta
                    });

            }

            await agregarEtiquetaAPublicacion(
                nuevaPublicacion.id,
                etiqueta.id,
                req.usuario.id
            );

        }

        res.redirect("/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear Publicacion"
        });

    }

}

export async function obtenerPublicacion(req, res) {

    try {

        const Publicacion = await obtenerPublicacionPorId(
            req.params.id
        );

        if (!Publicacion) {
            return res.status(404).json({
                mensaje: "Publicacion no encontrado"
            });
        }

        res.json(Publicacion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener Publicacion"
        });

    }

}

export async function modificarPublicacion(req, res) {

    try {

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion =
            await obtenerPublicacionPorId(id);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés modificar publicaciones ajenas"
            });
        }

        const { titulo, descripcion } = req.body;

        if (typeof titulo !== "string" || !titulo.trim()) {
            return res.status(400).json({
                mensaje: "El título es obligatorio"
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== "string"
        ) {
            return res.status(400).json({
                mensaje: "La descripción debe ser un texto"
            });
        }

        const publicacionActualizada =
            await actualizarPublicacion(
                id,
                {
                    titulo: titulo.trim(),
                    descripcion: descripcion?.trim() || null
                },
                req.usuario.id
            );

        if (!publicacionActualizada) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        res.json(publicacionActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar publicación"
        });

    }

}

export async function darDeBajaPublicacion(req, res) {

    try {

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion =
            await obtenerPublicacionPorId(id);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés eliminar publicaciones ajenas"
            });
        }

        const publicacionEliminada =
            await eliminarPublicacion(
                id,
                req.usuario.id
            );

        if (!publicacionEliminada) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        res.json({
            mensaje: "Publicación dada de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar publicación"
        });

    }

}

export async function buscarPublicaciones(req, res) {

    try {

        const publicaciones =
            await buscarPorEtiqueta(
                req.params.etiqueta
            );

        res.json(publicaciones);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error en la búsqueda"
        });

    }

}

export function mostrarFormularioPublicacion(req, res) {

    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }

    res.render("nuevaPublicacion");

}