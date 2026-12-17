import sharp from "sharp";

import {
    obtenerPerfilPublico,
    actualizarPerfil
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

export async function mostrarEditarPerfil(req, res) {

    try {

        const perfil = await obtenerPerfilPublico(req.usuario.id);

        if (!perfil) {

            return res.status(404).send(
                "Usuario no encontrado"
            );

        }

        res.render("editarPerfil", {
            perfil,
            tituloPagina: "Editar perfil",
            error: null
        });

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al obtener los datos del perfil"
        );

    }

}


export async function guardarPerfil(req, res) {

    try {

        const usuarioId = req.usuario.id;

        const perfilActual = await obtenerPerfilPublico(usuarioId);

        if (!perfilActual) {

            return res.status(404).send(
                "Usuario no encontrado"
            );

        }

        const nombre = typeof req.body.nombre === "string"
            ? req.body.nombre.trim()
            : "";

        const biografia = typeof req.body.biografia === "string"
            ? req.body.biografia.trim()
            : "";

        const eliminarFoto = req.body.eliminarFoto === "true";


        // Validación de datos
        function mostrarError(mensaje) {

            return res.status(400).render("editarPerfil", {
                perfil: {
                    ...perfilActual,
                    nombre,
                    biografia
                },
                tituloPagina: "Editar perfil",
                error: mensaje
            });

        }


        if (!nombre || [...nombre].length > 100) {

            return mostrarError(
                "El nombre debe contener entre 1 y 100 caracteres."
            );

        }

        if ([...biografia].length > 1000) {

            return mostrarError(
                "La biografía no puede superar los 1000 caracteres."
            );

        }

        if (eliminarFoto && req.file) {

            return mostrarError(
                "No podés cargar y eliminar la fotografía al mismo tiempo."
            );

        }


        // Configuración de la fotografía
        let modificarFoto = eliminarFoto;
        let fotoPerfil = null;


        // Procesamiento de una nueva fotografía
        if (req.file) {

            try {

                const imagen = sharp(req.file.buffer, {
                    limitInputPixels: 40000000
                });

                const metadatos = await imagen.metadata();

                const formatosPermitidos = [
                    "jpeg",
                    "png",
                    "webp"
                ];

                if (!formatosPermitidos.includes(metadatos.format)) {

                    return mostrarError(
                        "La fotografía debe tener formato JPEG, PNG o WebP."
                    );

                }

                const imagenProcesada = await imagen
                    .autoOrient()
                    .resize(512, 512, {
                        fit: "inside",
                        withoutEnlargement: true
                    })
                    .webp({
                        quality: 85
                    })
                    .toBuffer();

                fotoPerfil =
                    `data:image/webp;base64,${imagenProcesada.toString("base64")}`;

                modificarFoto = true;

            } catch (error) {

                return mostrarError(
                    "No se pudo procesar la fotografía seleccionada."
                );

            }

        }


        // Actualización del perfil
        const perfilActualizado = await actualizarPerfil(
            usuarioId,
            {
                nombre,
                biografia: biografia || null,
                modificarFoto,
                foto_perfil: fotoPerfil
            }
        );

        if (!perfilActualizado) {

            return res.status(404).send(
                "Usuario no encontrado"
            );

        }


        // Actualización del nombre en la sesión
        req.session.nombre = perfilActualizado.nombre;


        return res.redirect(
            303,
            `/perfiles/${usuarioId}`
        );

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al actualizar el perfil"
        );

    }

}