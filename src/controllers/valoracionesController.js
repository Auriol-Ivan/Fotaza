import {
    obtenerValoraciones,
    obtenerValoracionPorId,
    crearValoracion,
    actualizarValoracion,
    eliminarValoracion,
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

        const nuevaValoracion = await crearValoracion(req.body);

        res.status(201).json(nuevaValoracion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear Valoracion"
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