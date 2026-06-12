import {
    obtenerPublicaciones,
    obtenerPublicacionPorId,
    crearPublicacion,
    actualizarPublicacion,
    eliminarPublicacion,
    buscarPorEtiqueta,
} from "../models/publicacionesModel.js";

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

        const publicacion = {
            usuario_id: req.session.usuarioId,
            titulo: req.body.titulo,
            descripcion: req.body.descripcion
        };

        await crearPublicacion(publicacion);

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