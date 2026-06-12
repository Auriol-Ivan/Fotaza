import {
    seguirUsuario,
    obtenerSeguidores,
    obtenerSeguidos,
    dejarDeSeguir
} from "../models/seguidoresModel.js";

export async function seguir(req, res) {

    try {

        const seguidor_id =
            req.session.usuarioId;

        const seguido_id =
            req.body.seguido_id;

        if (seguidor_id === Number(seguido_id)) {
            return res.redirect("/");
        }

        if (req.body.accion === "dejar") {

            await dejarDeSeguir(
                seguidor_id,
                seguido_id
            );

        } else {

            await seguirUsuario(
                seguidor_id,
                seguido_id
            );

        }

        res.redirect("/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al seguir usuario"
        });

    }

}

export async function listarSeguidores(req, res) {

    try {

        const seguidores = await obtenerSeguidores(
            req.params.id
        );

        res.json(seguidores);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener seguidores"
        });

    }

}

export async function listarSeguidos(req, res) {

    try {

        const seguidos = await obtenerSeguidos(
            req.params.id
        );

        res.json(seguidos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener seguidos"
        });

    }

}

export async function dejarDeSeguirUsuario(req, res) {

    try {

        const { seguidor_id, seguido_id } = req.body;

        const resultado = await dejarDeSeguir(
            seguidor_id,
            seguido_id
        );

        if (!resultado) {

            return res.status(404).json({
                mensaje: "Seguimiento no encontrado"
            });

        }

        res.json({
            mensaje: "Dejó de seguir correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al dejar de seguir"
        });

    }

}