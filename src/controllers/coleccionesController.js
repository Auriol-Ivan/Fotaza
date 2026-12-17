import { responderError } from "../middlewares/errorMiddleware.js";

import {
    crearColeccion,
    obtenerColecciones,
    obtenerColeccionPorId,
    renombrarColeccion,
    eliminarColeccion,
    agregarPublicacionAColeccion,
    quitarPublicacionDeColeccion,
    obtenerPublicacionesDeColeccion,
    existePublicacionEnColeccion
} from "../models/coleccionesModel.js";
import {
    obtenerPublicacionesPorIds
} from "../models/publicacionesModel.js";


function validarId(valor) {

    if (
        typeof valor !== "string" &&
        typeof valor !== "number"
    ) {
        return false;
    }

    const id = Number(valor);

    return Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647;

}


function validarNombre(nombre) {

    return typeof nombre === "string" &&
        nombre.trim().length > 0 &&
        [...nombre.trim()].length <= 100;

}


export async function mostrarColecciones(req, res) {

    try {

        const colecciones = await obtenerColecciones(
            req.usuario.id
        );

        return res.render("colecciones", {
            colecciones,
            usuario: req.usuario.nombre,
            usuarioId: req.usuario.id
        });

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al obtener las colecciones" })
                : responderError(req, res, 500, "Error al obtener las colecciones");

    }

}


export async function mostrarColeccion(req, res) {

    try {

        const { id } = req.params;

        if (!validarId(id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de colección inválido" })
                : responderError(req, res, 400, "ID de colección inválido");

        }

        const coleccionId = Number(id);
        const usuarioId = req.usuario.id;

        const coleccion = await obtenerColeccionPorId(
            coleccionId,
            usuarioId
        );

        if (!coleccion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Colección no encontrada" })
                : responderError(req, res, 404, "Colección no encontrada");

        }

        const guardadas = await obtenerPublicacionesDeColeccion(
            coleccionId,
            usuarioId
        );

        const ids = guardadas.map(
            publicacion => publicacion.publicacion_id
        );

        const publicaciones = await obtenerPublicacionesPorIds(
            ids,
            usuarioId
        );

        return res.render("coleccion", {
            coleccion,
            publicaciones,
            usuario: req.usuario.nombre,
            usuarioId
        });

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al obtener la colección" })
                : responderError(req, res, 500, "Error al obtener la colección");

    }

}

export async function registrarColeccion(req, res) {

    try {

        const { nombre } = req.body ?? {};

        if (!validarNombre(nombre)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "El nombre debe tener entre 1 y 100 caracteres" })
                : responderError(req, res, 400, "El nombre debe tener entre 1 y 100 caracteres");

        }

        const coleccion = await crearColeccion(
            req.usuario.id,
            nombre.trim()
        );

        if (!coleccion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(409).json({ mensaje: "Ya tenés una colección con ese nombre" })
                : responderError(req, res, 409, "Ya tenés una colección con ese nombre");

        }

        return res.redirect(303, "/colecciones");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al crear la colección" })
                : responderError(req, res, 500, "Error al crear la colección");

    }

}


export async function modificarColeccion(req, res) {

    try {

        const { id } = req.params;
        const { nombre } = req.body ?? {};

        if (!validarId(id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de colección inválido" })
                : responderError(req, res, 400, "ID de colección inválido");

        }

        if (!validarNombre(nombre)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "El nombre debe tener entre 1 y 100 caracteres" })
                : responderError(req, res, 400, "El nombre debe tener entre 1 y 100 caracteres");

        }

        const coleccion = await renombrarColeccion(
            Number(id),
            req.usuario.id,
            nombre.trim()
        );

        if (!coleccion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Colección no encontrada" })
                : responderError(req, res, 404, "Colección no encontrada");

        }

        return res.redirect(303, "/colecciones");

    } catch (error) {

        if (error.code === "23505") {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(409).json({ mensaje: "Ya tenés una colección con ese nombre" })
                : responderError(req, res, 409, "Ya tenés una colección con ese nombre");

        }

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al modificar la colección" })
                : responderError(req, res, 500, "Error al modificar la colección");

    }

}


export async function borrarColeccion(req, res) {

    try {

        const { id } = req.params;

        if (!validarId(id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de colección inválido" })
                : responderError(req, res, 400, "ID de colección inválido");

        }

        const coleccion = await eliminarColeccion(
            Number(id),
            req.usuario.id
        );

        if (!coleccion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Colección no encontrada" })
                : responderError(req, res, 404, "Colección no encontrada");

        }

        return res.redirect(303, "/colecciones");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al eliminar la colección" })
                : responderError(req, res, 500, "Error al eliminar la colección");

    }

}


export async function guardarPublicacionEnColeccion(req, res) {

    try {

        const {
            coleccion_id,
            publicacion_id,
            origen
        } = req.body ?? {};

        if (
            !validarId(coleccion_id) ||
            !validarId(publicacion_id)
        ) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de colección o publicación inválido" })
                : responderError(req, res, 400, "ID de colección o publicación inválido");

        }

        const coleccionId = Number(coleccion_id);
        const publicacionId = Number(publicacion_id);
        const usuarioId = req.usuario.id;

        const coleccion = await obtenerColeccionPorId(
            coleccionId,
            usuarioId
        );

        if (!coleccion) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Colección no encontrada" })
                : responderError(req, res, 404, "Colección no encontrada");

        }

        const resultado = await agregarPublicacionAColeccion(
            coleccionId,
            publicacionId,
            usuarioId
        );

        if (!resultado) {

            const existente = await existePublicacionEnColeccion(
                coleccionId,
                publicacionId,
                usuarioId
            );

            if (!existente) {

                return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Publicación no disponible" })
                : responderError(req, res, 404, "Publicación no disponible");

            }

        }

        const destino = origen === "favoritos"
            ? "/favoritos"
            : "/";

        return res.redirect(303, destino);

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al guardar la publicación en la colección" })
                : responderError(req, res, 500, "Error al guardar la publicación en la colección");

    }

}


export async function retirarPublicacionDeColeccion(req, res) {

    try {

        const { id } = req.params;
        const { publicacion_id } = req.body ?? {};

        if (
            !validarId(id) ||
            !validarId(publicacion_id)
        ) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de colección o publicación inválido" })
                : responderError(req, res, 400, "ID de colección o publicación inválido");

        }

        const resultado = await quitarPublicacionDeColeccion(
            Number(id),
            Number(publicacion_id),
            req.usuario.id
        );

        if (!resultado) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Publicación no encontrada en la colección" })
                : responderError(req, res, 404, "Publicación no encontrada en la colección");

        }

        return res.redirect(303, `/colecciones/${Number(id)}`);

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al quitar la publicación de la colección" })
                : responderError(req, res, 500, "Error al quitar la publicación de la colección");

    }

}