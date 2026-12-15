import pool from "../config/db.js";
import { prepararImagenVisible } from "../services/imagenesService.js";

async function agruparPublicaciones(filas) {

    const publicaciones = new Map();

    for (const fila of filas) {

        if (!publicaciones.has(fila.id)) {

            publicaciones.set(fila.id, {
                id: fila.id,
                usuario_id: fila.usuario_id,
                titulo: fila.titulo,
                descripcion: fila.descripcion,
                autor: fila.autor,
                fecha_publicacion: fila.fecha_publicacion,
                imagenes: []
            });

        }

        if (fila.imagen_id !== null) {

            const imagen = await prepararImagenVisible({
                id: fila.imagen_id,
                imagen_base64: fila.imagen_base64,
                orden: fila.orden,
                copyright: fila.copyright,
                marca_agua: fila.marca_agua,
                comentarios_cerrados: fila.comentarios_cerrados,
                promedio_valoracion: fila.promedio_valoracion
            });

            publicaciones.get(fila.id).imagenes.push(imagen);

        }

    }

    return Array.from(publicaciones.values());
}

export async function obtenerPublicaciones(
    soloSinCopyright = false
) {

    const resultado = await pool.query(
        `SELECT
            p.*,
            u.nombre AS autor,
            i.id AS imagen_id,
            i.imagen_base64,
            i.orden,
            i.copyright,
            i.marca_agua,
            i.comentarios_cerrados,
            COALESCE(
                ROUND(AVG(v.puntuacion), 1),
                0
            ) AS promedio_valoracion
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE p.fecha_baja IS NULL
        AND (
            $1::boolean = FALSE
            OR i.copyright = FALSE
        )
        GROUP BY
            p.id,
            u.nombre,
            i.id,
            i.imagen_base64,
            i.orden,
            i.copyright,
            i.marca_agua,
            i.comentarios_cerrados
        ORDER BY
            p.id,
            i.orden,
            i.id`,
        [soloSinCopyright]
    );

    return agruparPublicaciones(resultado.rows);
}

export async function crearPublicacionCompleta(
    publicacion,
    imagenes,
    etiquetas
) {

    const cliente = await pool.connect();

    try {

        await cliente.query("BEGIN");

        // Crear la publicación
        const resultadoPublicacion = await cliente.query(
            `INSERT INTO publicaciones
                (usuario_id, titulo, descripcion)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                publicacion.usuario_id,
                publicacion.titulo,
                publicacion.descripcion
            ]
        );

        const nuevaPublicacion =
            resultadoPublicacion.rows[0];

        // Guardar las imágenes
        for (const imagen of imagenes) {

            await cliente.query(
                `INSERT INTO imagenes
                    (publicacion_id, imagen_base64, orden, copyright, marca_agua)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    nuevaPublicacion.id,
                    imagen.imagen_base64,
                    imagen.orden,
                    imagen.copyright ?? true,
                    (imagen.copyright ?? true)
                        ? (imagen.marca_agua ?? null)
                        : null
                ]
            );

        }

        // Crear y asociar las etiquetas
        for (const nombreEtiqueta of etiquetas) {

            const resultadoEtiqueta = await cliente.query(
                `INSERT INTO etiquetas (nombre)
                 VALUES ($1)
                 ON CONFLICT (nombre)
                 DO UPDATE SET nombre = EXCLUDED.nombre
                 RETURNING id`,
                [nombreEtiqueta]
            );

            const etiquetaId =
                resultadoEtiqueta.rows[0].id;

            await cliente.query(
                `INSERT INTO publicacion_etiqueta
                    (publicacion_id, etiqueta_id)
                 VALUES ($1, $2)
                 ON CONFLICT (publicacion_id, etiqueta_id)
                 DO NOTHING`,
                [
                    nuevaPublicacion.id,
                    etiquetaId
                ]
            );

        }

        await cliente.query("COMMIT");

        return nuevaPublicacion;

    } catch (error) {

        await cliente.query("ROLLBACK");

        throw error;

    } finally {

        cliente.release();

    }
}

export async function obtenerPublicacionParaEditar(id) {

    const resultadoPublicacion = await pool.query(
        `SELECT
            p.*,
            EXISTS (
                SELECT 1
                FROM denuncias d
                JOIN imagenes i
                    ON d.imagen_id = i.id
                WHERE i.publicacion_id = p.id
            ) AS denunciada
         FROM publicaciones p
         WHERE p.id = $1
         AND p.fecha_baja IS NULL`,
        [id]
    );

    const publicacion = resultadoPublicacion.rows[0];

    if (!publicacion) {
        return null;
    }

    const resultadoImagenes = await pool.query(
        `SELECT id, imagen_base64, orden, copyright, marca_agua
         FROM imagenes
         WHERE publicacion_id = $1
         AND fecha_baja IS NULL
         ORDER BY orden, id`,
        [id]
    );

    const resultadoEtiquetas = await pool.query(
        `SELECT e.nombre
         FROM etiquetas e
         JOIN publicacion_etiqueta pe
            ON e.id = pe.etiqueta_id
         WHERE pe.publicacion_id = $1
         ORDER BY e.nombre`,
        [id]
    );

    publicacion.imagenes = resultadoImagenes.rows;

    publicacion.etiquetas = resultadoEtiquetas.rows.map(
        etiqueta => etiqueta.nombre
    );

    return publicacion;
}

export async function actualizarPublicacion(
    id,
    publicacion,
    usuarioId,
    etiquetas,
    imagenesNuevas,
    idsEliminar,
    configuracionesImagenes = []
) {

    const cliente = await pool.connect();

    try {

        await cliente.query("BEGIN");

        // Verificar y bloquear la publicación durante la edición
        const resultadoPublicacion = await cliente.query(
            `SELECT *
             FROM publicaciones
             WHERE id = $1
             AND fecha_baja IS NULL
             FOR UPDATE`,
            [id]
        );

        const existente = resultadoPublicacion.rows[0];

        if (!existente) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 404,
                mensaje: "Publicación no encontrada"
            };
        }

        if (existente.usuario_id !== usuarioId) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 403,
                mensaje: "No podés modificar publicaciones ajenas"
            };
        }

        // Comprobar si alguna imagen fue denunciada
        const resultadoDenuncias = await cliente.query(
            `SELECT EXISTS (
                SELECT 1
                FROM denuncias d
                JOIN imagenes i
                    ON d.imagen_id = i.id
                WHERE i.publicacion_id = $1
            ) AS denunciada`,
            [id]
        );

        if (resultadoDenuncias.rows[0].denunciada) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 403,
                mensaje: "No se puede modificar una publicación denunciada"
            };
        }

        // Obtener las imágenes activas
        const resultadoImagenes = await cliente.query(
            `SELECT id, orden
             FROM imagenes
             WHERE publicacion_id = $1
             AND fecha_baja IS NULL
             ORDER BY orden, id
             FOR UPDATE`,
            [id]
        );

        const imagenesActuales = resultadoImagenes.rows;

        const idsActuales = new Set(
            imagenesActuales.map(imagen => imagen.id)
        );

        // Verificar que las imágenes a eliminar sean válidas
        if (idsEliminar.some(idImagen => !idsActuales.has(idImagen))) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 400,
                mensaje: "Una de las imágenes no pertenece a la publicación o ya fue eliminada"
            };
        }

        // Validar las configuraciones de imágenes existentes
        const configuracionesPorId = new Map();

        for (const configuracion of configuracionesImagenes) {

            if (
                !idsActuales.has(configuracion.id) ||
                configuracionesPorId.has(configuracion.id)
            ) {

                await cliente.query("ROLLBACK");

                return {
                    ok: false,
                    estado: 400,
                    mensaje: "Configuración de imagen inválida o duplicada"
                };
            }

            configuracionesPorId.set(
                configuracion.id,
                configuracion
            );
        }

        const cantidadFinal =
            imagenesActuales.length -
            idsEliminar.length +
            imagenesNuevas.length;

        if (cantidadFinal < 1 || cantidadFinal > 10) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 400,
                mensaje: "La publicación debe conservar entre 1 y 10 imágenes"
            };
        }

        if (!Array.isArray(etiquetas) || !etiquetas.length) {

            await cliente.query("ROLLBACK");

            return {
                ok: false,
                estado: 400,
                mensaje: "La publicación debe conservar al menos una etiqueta"
            };
        }

        // Actualizar título y descripción
        await cliente.query(
            `UPDATE publicaciones
             SET titulo = $1,
                 descripcion = $2
             WHERE id = $3`,
            [
                publicacion.titulo,
                publicacion.descripcion,
                id
            ]
        );

        // Dar de baja las imágenes seleccionadas
        if (idsEliminar.length) {

            await cliente.query(
                `UPDATE imagenes
                 SET fecha_baja = CURRENT_TIMESTAMP
                 WHERE publicacion_id = $1
                 AND id = ANY($2::integer[])
                 AND fecha_baja IS NULL`,
                [id, idsEliminar]
            );
        }

        // Reordenar las imágenes conservadas
        const idsAEliminar = new Set(idsEliminar);

        const imagenesConservadas = imagenesActuales.filter(
            imagen => !idsAEliminar.has(imagen.id)
        );

        let orden = 1;

        for (const imagen of imagenesConservadas) {

            const configuracion =
                configuracionesPorId.get(imagen.id);

            if (configuracion) {

                await cliente.query(
                    `UPDATE imagenes
             SET orden = $1,
                 copyright = $2,
                 marca_agua = $3
             WHERE id = $4
             AND publicacion_id = $5
             AND fecha_baja IS NULL`,
                    [
                        orden,
                        configuracion.copyright,
                        configuracion.copyright
                            ? configuracion.marca_agua
                            : null,
                        imagen.id,
                        id
                    ]
                );

            } else {

                await cliente.query(
                    `UPDATE imagenes
             SET orden = $1
             WHERE id = $2`,
                    [orden, imagen.id]
                );

            }

            orden++;
        }

        // Incorporar las imágenes nuevas
        for (const imagen of imagenesNuevas) {

            await cliente.query(
                `INSERT INTO imagenes
                    (publicacion_id, imagen_base64, orden, copyright, marca_agua)
                 VALUES ($1, $2, $3, $4, $5)`,
                [
                    id,
                    imagen.imagen_base64,
                    orden,
                    imagen.copyright ?? true,
                    (imagen.copyright ?? true)
                        ? (imagen.marca_agua ?? null)
                        : null
                ]
            );

            orden++;
        }

        // Eliminar las asociaciones anteriores de etiquetas
        await cliente.query(
            `DELETE FROM publicacion_etiqueta
             WHERE publicacion_id = $1`,
            [id]
        );

        // Crear y asociar las etiquetas actualizadas
        for (const nombreEtiqueta of etiquetas) {

            const resultadoEtiqueta = await cliente.query(
                `INSERT INTO etiquetas (nombre)
                 VALUES ($1)
                 ON CONFLICT (nombre)
                 DO UPDATE SET nombre = EXCLUDED.nombre
                 RETURNING id`,
                [nombreEtiqueta]
            );

            await cliente.query(
                `INSERT INTO publicacion_etiqueta
                    (publicacion_id, etiqueta_id)
                 VALUES ($1, $2)
                 ON CONFLICT (publicacion_id, etiqueta_id)
                 DO NOTHING`,
                [
                    id,
                    resultadoEtiqueta.rows[0].id
                ]
            );
        }

        await cliente.query("COMMIT");

        return {
            ok: true
        };

    } catch (error) {

        await cliente.query("ROLLBACK");

        throw error;

    } finally {

        cliente.release();

    }
}

export async function eliminarPublicacion(id, usuarioId) {

    const resultado = await pool.query(
        `UPDATE publicaciones
         SET fecha_baja = CURRENT_TIMESTAMP
         WHERE id = $1
         AND usuario_id = $2
         AND fecha_baja IS NULL
         RETURNING *`,
        [
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function buscarPorEtiqueta(
    nombreEtiqueta,
    soloSinCopyright = false
) {

    const resultado = await pool.query(
        `SELECT
            p.*,
            u.nombre AS autor,
            i.id AS imagen_id,
            i.imagen_base64,
            i.orden,
            i.copyright,
            i.marca_agua,
            i.comentarios_cerrados,
            COALESCE(
                ROUND(AVG(v.puntuacion), 1),
                0
            ) AS promedio_valoracion
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE p.fecha_baja IS NULL
        AND (
            $2::boolean = FALSE
            OR i.copyright = FALSE
        )
        AND EXISTS (
            SELECT 1
            FROM publicacion_etiqueta pe
            JOIN etiquetas e
                ON pe.etiqueta_id = e.id
            WHERE pe.publicacion_id = p.id
            AND e.nombre ILIKE $1
        )
        GROUP BY
            p.id,
            u.nombre,
            i.id,
            i.imagen_base64,
            i.orden,
            i.copyright,
            i.marca_agua,
            i.comentarios_cerrados
        ORDER BY
            p.id,
            i.orden,
            i.id`,
        [nombreEtiqueta, soloSinCopyright]
    );

    return agruparPublicaciones(resultado.rows);
}

export async function obtenerPublicacionPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM publicaciones
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}