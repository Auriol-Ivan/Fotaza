import {
    crearDenunciaImagen,
    obtenerPublicacionesDenunciadas,
    obtenerDenunciasPorPublicacion,
    resolverDenunciasPublicacion
} from "../models/denunciasModel.js";

import {
    obtenerMotivosDenuncia
} from "../models/denunciasComentariosModel.js";

import {
    obtenerImagenPorId
} from "../models/imagenesModel.js";


function validarId(valor) {

    if (
        typeof valor !== "string" &&
        typeof valor !== "number"
    ) {
        return false;
    }

    const id = Number(valor);

    return (
        Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647
    );

}


export async function registrarDenunciaImagen(req, res) {

    try {

        const {
            imagen_id,
            motivo_id,
            justificacion
        } = req.body;

        if (
            !validarId(imagen_id) ||
            !validarId(motivo_id)
        ) {

            return res.status(400).send(
                "Imagen o motivo inválido"
            );

        }

        if (
            typeof justificacion !== "string" ||
            !justificacion.trim() ||
            [...justificacion.trim()].length > 1000
        ) {

            return res.status(400).send(
                "La justificación debe tener entre 1 y 1000 caracteres"
            );

        }

        const imagen = await obtenerImagenPorId(
            Number(imagen_id)
        );

        if (!imagen) {

            return res.status(404).send(
                "Imagen no encontrada"
            );

        }

        if (imagen.usuario_id === req.usuario.id) {

            return res.status(403).send(
                "No podés denunciar tus propias imágenes"
            );

        }

        const motivos = await obtenerMotivosDenuncia();

        if (!motivos.some(m => m.id === Number(motivo_id))) {

            return res.status(400).send(
                "Motivo de denuncia inválido"
            );

        }

        const denuncia = await crearDenunciaImagen(
            Number(imagen_id),
            req.usuario.id,
            Number(motivo_id),
            justificacion.trim()
        );

        if (!denuncia) {

            return res.status(409).send(
                "Ya denunciaste esta imagen o no está disponible"
            );

        }

        return res.redirect(303, "/");

    } catch (error) {

        console.error(error);

        return res.status(500).send(
            "Error al registrar la denuncia"
        );

    }

}


export async function mostrarPublicacionesDenunciadas(req, res) {

    try {

        const publicaciones =
            await obtenerPublicacionesDenunciadas();

        return res.render("moderacion", {
            publicaciones,
            usuario: req.usuario.nombre
        });

    } catch (error) {

        console.error(error);

        return res.status(500).send(
            "Error al recuperar las publicaciones denunciadas"
        );

    }

}


export async function mostrarDetalleDenuncias(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).send(
                "Publicación inválida"
            );

        }

        const publicacionId = Number(req.params.id);

        const publicaciones =
            await obtenerPublicacionesDenunciadas();

        const publicacion = publicaciones.find(
            p => p.id === publicacionId
        );

        if (!publicacion) {

            return res.status(404).send(
                "La publicación no está pendiente de moderación"
            );

        }

        const denuncias =
            await obtenerDenunciasPorPublicacion(publicacionId);

        return res.render("detalleModeracion", {
            publicacion,
            denuncias,
            usuario: req.usuario.nombre
        });

    } catch (error) {

        console.error(error);

        return res.status(500).send(
            "Error al recuperar las denuncias"
        );

    }

}


export async function resolverPublicacionDenunciada(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).send(
                "Publicación inválida"
            );

        }

        const { accion } = req.body;

        if (!["baja", "desestimar"].includes(accion)) {

            return res.status(400).send(
                "Acción de moderación inválida"
            );

        }

        const resultado = await resolverDenunciasPublicacion(
            Number(req.params.id),
            req.usuario.id,
            accion === "baja"
        );

        if (!resultado) {

            return res.status(409).send(
                "La publicación ya no está pendiente de moderación"
            );

        }

        return res.redirect(303, "/moderacion");

    } catch (error) {

        console.error(error);

        return res.status(500).send(
            "Error al resolver las denuncias"
        );

    }

}