import { responderError } from "../middlewares/errorMiddleware.js";

import {
    agregarFavorito,
    quitarFavorito,
    existeFavorito,
    obtenerFavoritos
} from "../models/favoritosModel.js";
import { obtenerPublicacionesPorIds } from "../models/publicacionesModel.js";
import { obtenerColecciones } from "../models/coleccionesModel.js";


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


export async function mostrarFavoritos(req, res) {

    try {

        const usuarioId = req.usuario.id;

        const favoritos = await obtenerFavoritos(usuarioId);

        const ids = favoritos.map(
            favorito => favorito.publicacion_id
        );

        const publicaciones = await obtenerPublicacionesPorIds(
            ids,
            usuarioId
        );

        const colecciones = await obtenerColecciones(usuarioId);

        return res.render("favoritos", {
            publicaciones,
            colecciones,
            usuario: req.usuario.nombre,
            usuarioId
        });

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al obtener los favoritos" })
                : responderError(req, res, 500, "Error al obtener los favoritos");

    }

}

export async function registrarFavorito(req, res) {

    try {

        const { publicacion_id } = req.body ?? {};

        if (!validarId(publicacion_id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de publicación inválido" })
                : responderError(req, res, 400, "ID de publicación inválido");

        }

        const usuarioId = req.usuario.id;
        const publicacionId = Number(publicacion_id);

        const favorito = await agregarFavorito(
            usuarioId,
            publicacionId
        );

        if (!favorito) {

            const existente = await existeFavorito(
                usuarioId,
                publicacionId
            );

            if (!existente) {

                return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Publicación no disponible" })
                : responderError(req, res, 404, "Publicación no disponible");

            }

        }

        return res.redirect(303, "/");

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al guardar el favorito" })
                : responderError(req, res, 500, "Error al guardar el favorito");

    }

}


export async function eliminarFavorito(req, res) {

    try {

        const { publicacion_id, origen } = req.body ?? {};

        if (!validarId(publicacion_id)) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(400).json({ mensaje: "ID de publicación inválido" })
                : responderError(req, res, 400, "ID de publicación inválido");

        }

        const favorito = await quitarFavorito(
            req.usuario.id,
            Number(publicacion_id)
        );

        if (!favorito) {

            return (req.accepts(["html", "json"]) === "json")
                ? res.status(404).json({ mensaje: "Favorito no encontrado" })
                : responderError(req, res, 404, "Favorito no encontrado");

        }

        const destino = origen === "favoritos"
            ? "/favoritos"
            : "/";

        return res.redirect(303, destino);

    } catch (error) {

        console.error(error);

        return (req.accepts(["html", "json"]) === "json")
                ? res.status(500).json({ mensaje: "Error al eliminar el favorito" })
                : responderError(req, res, 500, "Error al eliminar el favorito");

    }

}