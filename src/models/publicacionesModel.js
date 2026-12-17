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
                promedio_valoracion: fila.promedio_valoracion,
                cantidad_valoraciones: fila.cantidad_valoraciones,
                valoracion_propia: fila.valoracion_propia
            });

            publicaciones.get(fila.id).imagenes.push(imagen);

        }

    }

    return Array.from(publicaciones.values());
}

export async function obtenerPublicaciones(
    soloSinCopyright = false,
    usuarioId = null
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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $2::integer
            ) AS valoracion_propia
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
        [soloSinCopyright, usuarioId]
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
    soloSinCopyright = false,
    usuarioId = null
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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $3::integer
            ) AS valoracion_propia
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
        [nombreEtiqueta, soloSinCopyright, usuarioId]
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
export function ordenarPublicacionesInicio(publicaciones) {

    const destacadas = [];
    const restantes = [];

    for (const publicacion of publicaciones) {

        const imagenesDestacadas = publicacion.imagenes.filter(
            imagen =>
                Number(imagen.promedio_valoracion) >= 4 &&
                imagen.cantidad_valoraciones >= 3
        );

        if (imagenesDestacadas.length > 0) {

            const mejorImagen = imagenesDestacadas.sort(
                (a, b) =>
                    Number(b.promedio_valoracion) -
                    Number(a.promedio_valoracion) ||
                    b.cantidad_valoraciones -
                    a.cantidad_valoraciones
            )[0];

            destacadas.push({
                publicacion,
                promedio: Number(mejorImagen.promedio_valoracion),
                cantidad: mejorImagen.cantidad_valoraciones
            });

        } else {

            restantes.push(publicacion);

        }
    }

    destacadas.sort(
        (a, b) =>
            b.promedio - a.promedio ||
            b.cantidad - a.cantidad ||
            b.publicacion.id - a.publicacion.id
    );

    restantes.sort(
        (a, b) =>
            new Date(b.fecha_publicacion) -
            new Date(a.fecha_publicacion) ||
            b.id - a.id
    );

    const resultado = [];

    let indiceDestacadas = 0;
    let indiceRestantes = 0;

    while (
        indiceDestacadas < destacadas.length ||
        indiceRestantes < restantes.length
    ) {

        for (
            let i = 0;
            i < 2 && indiceDestacadas < destacadas.length;
            i++
        ) {

            resultado.push(
                destacadas[indiceDestacadas].publicacion
            );

            indiceDestacadas++;

        }

        if (indiceRestantes < restantes.length) {

            resultado.push(
                restantes[indiceRestantes]
            );

            indiceRestantes++;

        }
    }

    return resultado;
}

export async function obtenerPublicacionesPorUsuario(
    autorId,
    soloSinCopyright = false,
    usuarioId = null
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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $3::integer
            ) AS valoracion_propia
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE p.fecha_baja IS NULL
        AND u.fecha_baja IS NULL
        AND p.usuario_id = $1
        AND (
            $2::boolean = FALSE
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
            p.fecha_publicacion DESC,
            p.id DESC,
            i.orden,
            i.id`,
        [
            autorId,
            soloSinCopyright,
            usuarioId
        ]
    );

    return agruparPublicaciones(resultado.rows);
}export async function obtenerPublicacionesDeSeguidos(usuarioId) {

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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $1::integer
            ) AS valoracion_propia
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN seguidores s
            ON s.seguido_id = p.usuario_id
        JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE s.seguidor_id = $1
        AND p.fecha_baja IS NULL
        AND u.fecha_baja IS NULL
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
            p.fecha_publicacion DESC,
            p.id DESC,
            i.orden,
            i.id`,
        [usuarioId]
    );

    return agruparPublicaciones(resultado.rows);
}

export async function buscarPublicacionesAvanzada(
    filtros = {},
    soloSinCopyright = false,
    usuarioId = null
) {

    const parametros = [
        usuarioId,
        soloSinCopyright
    ];

    const condiciones = [
        "p.fecha_baja IS NULL",
        "u.fecha_baja IS NULL",
        "($2::boolean = FALSE OR i.copyright = FALSE)"
    ];

    if (filtros.texto) {

        parametros.push(`%${filtros.texto}%`);

        condiciones.push(`
            (
                p.titulo ILIKE $${parametros.length}
                OR p.descripcion ILIKE $${parametros.length}
            )
        `);

    }

    if (filtros.etiqueta) {

        parametros.push(filtros.etiqueta);

        condiciones.push(`
            EXISTS (
                SELECT 1
                FROM publicacion_etiqueta pe
                JOIN etiquetas e
                    ON pe.etiqueta_id = e.id
                WHERE pe.publicacion_id = p.id
                AND e.nombre ILIKE $${parametros.length}
            )
        `);

    }

    if (filtros.autor) {

        parametros.push(`%${filtros.autor}%`);

        condiciones.push(
            `u.nombre ILIKE $${parametros.length}`
        );

    }

    if (filtros.copyright === "con") {

        condiciones.push("i.copyright = TRUE");

    } else if (filtros.copyright === "sin") {

        condiciones.push("i.copyright = FALSE");

    }

    if (filtros.fechaDesde) {

        parametros.push(filtros.fechaDesde);

        condiciones.push(
            `p.fecha_publicacion >= $${parametros.length}::date`
        );

    }

    if (filtros.fechaHasta) {

        parametros.push(filtros.fechaHasta);

        condiciones.push(`
            p.fecha_publicacion <
            ($${parametros.length}::date + INTERVAL '1 day')
        `);

    }

    let having = "";

    if (filtros.valoracionMinima > 0) {

        parametros.push(filtros.valoracionMinima);

        having = `
            HAVING COALESCE(AVG(v.puntuacion), 0)
                >= $${parametros.length}::numeric
        `;

    }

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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $1::integer
            ) AS valoracion_propia
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE ${condiciones.join(" AND ")}
        GROUP BY
            p.id,
            u.nombre,
            i.id,
            i.imagen_base64,
            i.orden,
            i.copyright,
            i.marca_agua,
            i.comentarios_cerrados
        ${having}
        ORDER BY
            p.fecha_publicacion DESC,
            p.id DESC,
            i.orden,
            i.id`,
        parametros
    );

    const publicaciones = await agruparPublicaciones(
        resultado.rows
    );

    if (filtros.orden === "antiguas") {

        publicaciones.sort(
            (a, b) =>
                new Date(a.fecha_publicacion) -
                new Date(b.fecha_publicacion) ||
                a.id - b.id
        );

    } else if (filtros.orden === "valoradas") {

        const mejorValoracion = publicacion =>
            Math.max(
                0,
                ...publicacion.imagenes.map(
                    imagen => Number(imagen.promedio_valoracion)
                )
            );

        publicaciones.sort(
            (a, b) =>
                mejorValoracion(b) - mejorValoracion(a) ||
                new Date(b.fecha_publicacion) -
                new Date(a.fecha_publicacion) ||
                b.id - a.id
        );

    }

    return publicaciones;
}

export async function obtenerPublicacionesPorIds(
    ids,
    usuarioId = null
) {

    if (ids.length === 0) {
        return [];
    }

    const resultado = await pool.query(
        `
        SELECT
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
            ) AS promedio_valoracion,
            COUNT(v.id)::integer AS cantidad_valoraciones,
            MAX(v.puntuacion) FILTER (
                WHERE v.usuario_id = $2::integer
            ) AS valoracion_propia

        FROM publicaciones p

        INNER JOIN usuarios u
            ON p.usuario_id = u.id

        INNER JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL

        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id

        WHERE p.id = ANY($1::integer[])
            AND p.fecha_baja IS NULL
            AND u.fecha_baja IS NULL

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
            array_position($1::integer[], p.id),
            i.orden,
            i.id
        `,
        [ids, usuarioId]
    );

    return await agruparPublicaciones(resultado.rows);

}