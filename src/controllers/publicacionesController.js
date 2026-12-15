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
        && Number(id) > 0
        && Number(id) <= 2147483647;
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

function prepararImagenes(archivos, datos) {

    const normalizarCampo = valor => {

        if (valor === undefined) {
            return [];
        }

        return Array.isArray(valor)
            ? valor
            : [valor];
    };

    const licencias = normalizarCampo(datos.copyright);
    const marcasAgua = normalizarCampo(datos.marca_agua);

    if (
        datos.copyright !== undefined &&
        licencias.length !== archivos.length
    ) {
        return {
            ok: false,
            mensaje: "Debés definir una licencia para cada imagen"
        };
    }

    if (
        datos.marca_agua !== undefined &&
        marcasAgua.length !== archivos.length
    ) {
        return {
            ok: false,
            mensaje: "La configuración de marcas de agua es inválida"
        };
    }

    const imagenes = [];

    for (let indice = 0; indice < archivos.length; indice++) {

        const archivo = archivos[indice];

        if (!validarFormatoImagen(archivo)) {
            return {
                ok: false,
                mensaje: `La imagen ${indice + 1} tiene un formato inválido`
            };
        }

        const licencia = licencias[indice] ?? "true";

        if (
            licencia !== "true" &&
            licencia !== "false" &&
            licencia !== true &&
            licencia !== false
        ) {
            return {
                ok: false,
                mensaje: `La licencia de la imagen ${indice + 1} es inválida`
            };
        }

        const copyright =
            licencia === "true" || licencia === true;

        const textoMarca =
            marcasAgua[indice] === undefined
                ? ""
                : marcasAgua[indice];

        if (typeof textoMarca !== "string") {
            return {
                ok: false,
                mensaje: "La marca de agua debe ser un texto"
            };
        }

        const marcaNormalizada = textoMarca.trim();

        if ([...marcaNormalizada].length > 150) {
            return {
                ok: false,
                mensaje: "La marca de agua no puede superar los 150 caracteres"
            };
        }

        if (!copyright && marcaNormalizada) {
            return {
                ok: false,
                mensaje: "Las imágenes sin copyright no pueden tener marca de agua"
            };
        }

        imagenes.push({

            imagen_base64:
                `data:${archivo.mimetype};base64,` +
                archivo.buffer.toString("base64"),

            orden: indice + 1,

            copyright,

            marca_agua: copyright
                ? marcaNormalizada || null
                : null

        });
    }

    return {
        ok: true,
        imagenes
    };
}

function validarConfiguracionesImagenes(datos) {

    if (datos === undefined) {
        return {
            ok: true,
            configuraciones: []
        };
    }

    let configuraciones;

    try {

        configuraciones = JSON.parse(datos);

    } catch {

        return {
            ok: false,
            mensaje: "Configuración de imágenes inválida"
        };
    }

    if (
        !Array.isArray(configuraciones) ||
        configuraciones.length > 10
    ) {
        return {
            ok: false,
            mensaje: "Configuración de imágenes inválida"
        };
    }

    const configuracionesNormalizadas = [];
    const idsProcesados = new Set();

    for (const configuracion of configuraciones) {

        if (
            !configuracion ||
            typeof configuracion !== "object" ||
            !Number.isInteger(configuracion.id) ||
            !validarId(configuracion.id)
        ) {
            return {
                ok: false,
                mensaje: "ID de imagen inválido"
            };
        }

        const id = configuracion.id;

        if (idsProcesados.has(id)) {
            return {
                ok: false,
                mensaje: "Configuración de imagen duplicada"
            };
        }

        if (typeof configuracion.copyright !== "boolean") {
            return {
                ok: false,
                mensaje: "Licencia de imagen inválida"
            };
        }

        if (typeof configuracion.marca_agua !== "string") {
            return {
                ok: false,
                mensaje: "La marca de agua debe ser un texto"
            };
        }

        const marcaAgua = configuracion.marca_agua.trim();

        if ([...marcaAgua].length > 150) {
            return {
                ok: false,
                mensaje: "La marca de agua no puede superar los 150 caracteres"
            };
        }

        if (!configuracion.copyright && marcaAgua) {
            return {
                ok: false,
                mensaje: "Las imágenes sin copyright no pueden tener marca de agua"
            };
        }

        idsProcesados.add(id);

        configuracionesNormalizadas.push({
            id,
            copyright: configuracion.copyright,
            marca_agua: configuracion.copyright
                ? marcaAgua || null
                : null
        });
    }

    return {
        ok: true,
        configuraciones: configuracionesNormalizadas
    };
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

        const resultadoImagenes = prepararImagenes(
            req.files,
            req.body ?? {}
        );

        if (!resultadoImagenes.ok) {
            return res.status(400).json({
                mensaje: resultadoImagenes.mensaje
            });
        }

        const publicacion = {
            usuario_id: req.usuario.id,
            titulo: titulo.trim(),
            descripcion: descripcion?.trim() || null
        };

        await crearPublicacionCompleta(
            publicacion,
            resultadoImagenes.imagenes,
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

        const id = Number(req.params.id);

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: "ID de publicación inválido"
            });
        }

        const publicacion = await obtenerPublicacionPorId(id);

        if (!publicacion) {
            return res.status(404).json({
                mensaje: "Publicación no encontrada"
            });
        }

        res.json(publicacion);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener publicación"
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

        const resultadoImagenes = prepararImagenes(
            archivos,
            req.body ?? {}
        );

        if (!resultadoImagenes.ok) {
            return res.status(400).json({
                mensaje: resultadoImagenes.mensaje
            });
        }

        const resultadoConfiguraciones =
            validarConfiguracionesImagenes(
                req.body?.configuracionesImagenes
            );

        if (!resultadoConfiguraciones.ok) {
            return res.status(400).json({
                mensaje: resultadoConfiguraciones.mensaje
            });
        }

        const resultado = await actualizarPublicacion(
            id,
            {
                titulo: titulo.trim(),
                descripcion: descripcion?.trim() || null
            },
            req.usuario.id,
            etiquetasNormalizadas,
            resultadoImagenes.imagenes,
            idsNormalizados,
            resultadoConfiguraciones.configuraciones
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