import {
    obtenerPerfilPublico
} from "../models/usuariosModel.js";

import {
    obtenerPublicacionesPorUsuario
} from "../models/publicacionesModel.js";

import {
    obtenerSeguidores,
    obtenerSeguidos,
    existeSeguimiento
} from "../models/seguidoresModel.js";

export async function mostrarPerfil(req, res) {

    try {

        const perfilId = Number(req.params.id);

        if (
            !Number.isInteger(perfilId) ||
            perfilId <= 0 ||
            perfilId > 2147483647
        ) {

            return res.status(400).send(
                "ID de usuario inválido"
            );

        }

        const perfil = await obtenerPerfilPublico(perfilId);

        if (!perfil) {

            return res.status(404).send(
                "Usuario no encontrado"
            );

        }

        const autenticado = !!req.usuario;
        const usuarioId = req.usuario?.id ?? null;

        const esPerfilPropio = usuarioId === perfilId;

        const [publicaciones, seguidores, seguidos] =
            await Promise.all([
                obtenerPublicacionesPorUsuario(
                    perfilId,
                    !autenticado,
                    usuarioId
                ),
                obtenerSeguidores(perfilId),
                obtenerSeguidos(perfilId)
            ]);

        let siguiendo = false;

        if (autenticado && !esPerfilPropio) {

            siguiendo = !!await existeSeguimiento(
                usuarioId,
                perfilId
            );

        }

        res.render("perfil", {
            perfil,
            publicaciones,
            cantidadSeguidores: seguidores.length,
            cantidadSeguidos: seguidos.length,
            autenticado,
            usuario: req.usuario?.nombre ?? null,
            usuarioId,
            esPerfilPropio,
            siguiendo
        });

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al obtener el perfil"
        );

    }

}