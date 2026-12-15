import {
    obtenerPublicaciones,
    obtenerPublicacionPorId,
    obtenerPublicacionParaEditar,
    crearPublicacionCompleta,
    actualizarPublicacion,
    eliminarPublicacion,
    buscarPorEtiqueta
} from "../models/publicacionesModel.js";

function validarId(id) {
    return Number.isSafeInteger(Number(id))
        && Number(id) > 0;
}

function validarFormatoImagen(archivo) {

    const buffer = archivo.buffer;

    if (!Buffer.isBuffer(buffer)) {
        return false;
    }

    switch (archivo.mimetype) {

        case "image/jpeg":

            return buffer.length >= 3 &&
                buffer[0] === 0xFF &&
                buffer[1] === 0xD8 &&
                buffer[2] === 0xFF;

        case "image/png":

            return buffer.length >= 8 &&
                buffer.subarray(0, 8).equals(
                    Buffer.from([
                        0x89, 0x50, 0x4E, 0x47,
                        0x0D, 0x0A, 0x1A, 0x0A
                    ])
                );

        case "image/webp":

            return buffer.length >= 12 &&
                buffer.toString("ascii", 0, 4) === "RIFF" &&
                buffer.toString("ascii", 8, 12) === "WEBP";

        default:

            return false;
    }
}

export async function listarPublicaciones(req, res) {
    try {
        const publicaciones = await obtenerPublicaciones();

        res.json(publicaciones);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener publicaciones"
        });
    }
}

export async function registrarPublicacion(req, res) {

    try {

        const {
            titulo,
            descripcion,
            etiquetas
        } = req.body ?? {};

        if (typeof titulo !== "string" || !titulo.trim()) {
            return res.status(400).json({
                mensaje: "El título es obligatorio"
            });
        }

        if ([...titulo.trim()].length > 255) {
            return res.status(400).json({
                mensaje: "El título no puede superar los 255 caracteres"
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== "string"
        ) {
            return res.status(400).json({
                mensaje: "La descripción debe ser un texto"
            });
        }

        if (!Array.isArray(req.files) || !req.files.length) {
            return res.status(400).json({
                mensaje: "Debés seleccionar al menos una imagen"
            });
        }

        if (req.files.length > 10) {
            return res.status(400).json({
                mensaje: "Se permiten hasta 10 imágenes"
            });
        }

        if (typeof etiquetas !== "string") {
            return res.status(400).json({
                mensaje: "Debés ingresar al menos una etiqueta"
            });
        }

        const etiquetasNormalizadas = [
            ...new Set(
                etiquetas
                    .split(",")
                    .map(e => e.trim().toLowerCase())
                    .filter(e => e.length > 0)
            )
        ];

        if (!etiquetasNormalizadas.length) {
            return res.status(400).json({
                mensaje: "Debés ingresar al menos una etiqueta"
            });
        }

        if (
            etiquetasNormalizadas.some(
                e => [...e].length > 50
            )
        ) {
            return res.status(400).json({
                mensaje: "Cada etiqueta puede tener hasta 50 caracteres"
            });
        }

        for (const archivo of req.files) {

            if (!validarFormatoImagen(archivo)) {
                return res.status(400).json({
                    mensaje: "Una de las imágenes tiene un formato inválido"
                });
            }
        }

        const imagenes = req.files.map((archivo, indice) => ({

            imagen_base64:
                `data:${archivo.mimetype};base64,` +
                archivo.buffer.toString("base64"),

            orden: indice + 1

        }));

        const publicacion = {
            usuario_id: req.usuario.id,
            titulo: titulo.trim(),
            descripcion: descripcion?.trim() || null
        };

        await crearPublicacionCompleta(
            publicacion,
            imagenes,
            etiquetasNormalizadas
        );

        res.redirect("/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear la publicación"
        });

    }
}

export async function obtenerPublicacion(req, res) {

    try {

        const Publicacion = await obtenerPublicacionPorId(
            req.params.id
        );

        if (!Publicacion) {
            return res.status(404).json({
                mensaje: "Publicacion no encontrado"
            });
        }

        res.json(Publicacion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener Publicacion"
        });

    }

}

export async function modificarPublicacion(req, res) {

    try {

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion =
            await obtenerPublicacionPorId(id);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés modificar publicaciones ajenas"
            });
        }

        const {
            titulo,
            descripcion,
            etiquetas,
            imagenesEliminar
        } = req.body ?? {};

        if (typeof titulo !== "string" || !titulo.trim()) {
            return res.status(400).json({
                mensaje: "El título es obligatorio"
            });
        }

        if ([...titulo.trim()].length > 255) {
            return res.status(400).json({
                mensaje: "El título no puede superar los 255 caracteres"
            });
        }

        if (
            descripcion !== undefined &&
            descripcion !== null &&
            typeof descripcion !== "string"
        ) {
            return res.status(400).json({
                mensaje: "La descripción debe ser un texto"
            });
        }

        if (typeof etiquetas !== "string") {
            return res.status(400).json({
                mensaje: "Debés ingresar al menos una etiqueta"
            });
        }

        const etiquetasNormalizadas = [
            ...new Set(
                etiquetas
                    .split(",")
                    .map(e => e.trim().toLowerCase())
                    .filter(e => e.length > 0)
            )
        ];

        if (!etiquetasNormalizadas.length) {
            return res.status(400).json({
                mensaje: "Debés ingresar al menos una etiqueta"
            });
        }

        if (
            etiquetasNormalizadas.some(
                e => [...e].length > 50
            )
        ) {
            return res.status(400).json({
                mensaje: "Cada etiqueta puede tener hasta 50 caracteres"
            });
        }

        const idsEliminar =
            imagenesEliminar === undefined
                ? []
                : Array.isArray(imagenesEliminar)
                    ? imagenesEliminar
                    : [imagenesEliminar];

        if (idsEliminar.some(idImagen => !validarId(idImagen))) {
            return res.status(400).json({
                mensaje: "Identificadores de imágenes inválidos"
            });
        }

        const idsNormalizados = [
            ...new Set(idsEliminar.map(Number))
        ];

        const archivos = req.files ?? [];

        if (archivos.length > 10) {
            return res.status(400).json({
                mensaje: "Se permiten hasta 10 imágenes"
            });
        }

        for (const archivo of archivos) {

            if (!validarFormatoImagen(archivo)) {
                return res.status(400).json({
                    mensaje: "Una de las imágenes tiene un formato inválido"
                });
            }
        }

        const imagenesNuevas = archivos.map(archivo => ({

            imagen_base64:
                `data:${archivo.mimetype};base64,` +
                archivo.buffer.toString("base64")

        }));

        const resultado = await actualizarPublicacion(
            id,
            {
                titulo: titulo.trim(),
                descripcion: descripcion?.trim() || null
            },
            req.usuario.id,
            etiquetasNormalizadas,
            imagenesNuevas,
            idsNormalizados
        );

        if (!resultado.ok) {
            return res.status(resultado.estado).json({
                mensaje: resultado.mensaje
            });
        }

        res.redirect(303, "/");

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar publicación"
        });

    }
}

export async function darDeBajaPublicacion(req, res) {

    try {

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion =
            await obtenerPublicacionPorId(id);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: "No podés eliminar publicaciones ajenas"
            });
        }

        const publicacionEliminada =
            await eliminarPublicacion(
                id,
                req.usuario.id
            );

        if (!publicacionEliminada) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        if (req.method === "POST") {
            return res.redirect(303, "/");
        }

        res.json({
            mensaje: "Publicación dada de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar publicación"
        });

    }

}

export async function buscarPublicaciones(req, res) {

    try {

        const publicaciones =
            await buscarPorEtiqueta(
                req.params.etiqueta
            );

        res.json(publicaciones);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error en la búsqueda"
        });

    }

}

export function mostrarFormularioPublicacion(req, res) {

    if (!req.session.usuarioId) {
        return res.redirect("/login");
    }

    res.render("nuevaPublicacion");

}

export async function mostrarFormularioEdicion(req, res) {

    try {

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).send(
                "ID de publicación inválido"
            );
        }

        const publicacion =
            await obtenerPublicacionParaEditar(id);

        if (!publicacion) {
            return res.status(404).send(
                "Publicación no encontrada"
            );
        }

        if (publicacion.usuario_id !== req.usuario.id) {
            return res.status(403).send(
                "No podés modificar publicaciones ajenas"
            );
        }

        if (publicacion.denunciada) {
            return res.status(403).send(
                "No se puede modificar una publicación denunciada"
            );
        }

        res.render("editarPublicacion", {
            publicacion
        });

    } catch (error) {

        console.error(error);

        res.status(500).send(
            "Error al cargar el formulario de edición"
        );

    }
}