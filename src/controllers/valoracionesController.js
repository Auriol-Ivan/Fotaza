import {
    obtenerValoraciones,
    obtenerValoracionPorId,
    crearValoracion,
    actualizarValoracion,
    eliminarValoracion,
    obtenerValoracionPorUsuarioEImagen,
} from "../models/valoracionesModel.js";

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

        const valoracionExistente =
            await obtenerValoracionPorUsuarioEImagen(
                req.session.usuarioId,
                req.body.imagen_id
            );

        if (valoracionExistente) {

            await actualizarValoracion(
                valoracionExistente.id,
                {
                    puntuacion:
                        req.body.puntuacion
                }
            );

        } else {

            await crearValoracion({
                usuario_id:
                    req.session.usuarioId,
                imagen_id:
                    req.body.imagen_id,
                puntuacion:
                    req.body.puntuacion
            });

        }

        res.redirect("/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje:
                "Error al crear Valoracion"
        });

    }

}

export async function obtenerValoracion(req, res) {

    try {

        const valoracion = await obtenerValoracionPorId(
            req.params.id
        );

        if (!valoracion) {
            return res.status(404).json({
                mensaje: "Valoracion no encontrado"
            });
        }

        res.json(valoracion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener Valoracion"
        });

    }

}

export async function modificarValoracion(req, res) {

    try {

        const ValoracionActualizada =
            await actualizarValoracion(
                req.params.id,
                req.body
            );

        if (!ValoracionActualizada) {

            return res.status(404).json({
                mensaje: "Valoracion no encontrado"
            });

        }

        res.json(ValoracionActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar Valoracion"
        });

    }

} export async function borrarValoracion(req, res) {

    try {

        const ValoracionEliminada =
            await eliminarValoracion(req.params.id);

        if (!ValoracionEliminada) {

            return res.status(404).json({
                mensaje: "Valoracion no encontrada"
            });

        }

        res.json({
            mensaje: "mensaje: Valoracion eliminada correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar Valoracion"
        });

    }

}