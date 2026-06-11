import {
    obtenerImagenes,
    obtenerImagenPorId,
    crearImagen,
    actualizarImagen,
    eliminarImagen,
} from "../models/imagenesModel.js";

export async function listarImagenes(req, res) {
    try {
        const imagenes = await obtenerImagenes();

        res.json(imagenes);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener imagenes"
        });
    }
}

export async function registrarImagen(req, res) {

    try {

        const nuevaImagen = await crearImagen(req.body);

        res.status(201).json(nuevaImagen);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear Imagen"
        });

    }

}

export async function obtenerImagen(req, res) {

    try {

        const Imagen = await obtenerImagenPorId(
            req.params.id
        );

        if (!Imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrado"
            });
        }

        res.json(Imagen);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener Imagen"
        });

    }

}

export async function modificarImagen(req, res) {

    try {

        const ImagenActualizada =
            await actualizarImagen(
                req.params.id,
                req.body
            );

        if (!ImagenActualizada) {

            return res.status(404).json({
                mensaje: "Imagen no encontrado"
            });

        }

        res.json(ImagenActualizada);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar Imagen"
        });

    }

} export async function darDeBajaImagen(req, res) {

    try {

        const ImagenEliminada =
            await eliminarImagen(req.params.id);

        if (!ImagenEliminada) {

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
            mensaje: "Error al eliminar Imagen"
        });

    }

}