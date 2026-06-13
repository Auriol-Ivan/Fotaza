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
            usuario_id: req.session.usuarioId,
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

        await crearImagen({
            publicacion_id: nuevaPublicacion.id,
            imagen_base64: imagenBase64,
            orden: 1
        });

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
                etiqueta.id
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

        const PublicacionActualizada =
            await actualizarPublicacion(
                req.params.id,
                req.body
            );

        if (!PublicacionActualizada) {

            return res.status(404).json({
                mensaje: "Publicacion no encontrado"
            });

        }

        res.json(PublicacionActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar Publicacion"
        });

    }

} export async function darDeBajaPublicacion(req, res) {

    try {

        const PublicacionEliminada =
            await eliminarPublicacion(req.params.id);

        if (!PublicacionEliminada) {

            return res.status(404).json({
                mensaje: "Publicacion no encontrada"
            });

        }

        res.json({
            mensaje: "Publicacion dada de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar Publicacion"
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