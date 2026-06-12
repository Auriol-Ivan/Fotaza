import {
    obtenerEtiquetas,
    crearEtiqueta,
    agregarEtiquetaAPublicacion
} from "../models/etiquetasModel.js";

export async function registrarEtiqueta(req, res) {

    try {

        const etiqueta = await crearEtiqueta(
            req.body
        );

        res.status(201).json(etiqueta);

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

        const relacion =
            await agregarEtiquetaAPublicacion(
                req.body.publicacion_id,
                req.body.etiqueta_id
            );

        res.status(201).json(relacion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al asociar etiqueta"
        });

    }

}