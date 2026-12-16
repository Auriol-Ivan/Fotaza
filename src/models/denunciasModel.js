import pool from "../config/db.js";

export async function crearDenunciaImagen(
    imagenId,
    denuncianteId,
    motivoId,
    justificacion
) {

    const resultado = await pool.query(
        `INSERT INTO denuncias (
            imagen_id,
            denunciante_id,
            motivo_id,
            justificacion
        )
        SELECT i.id, $2, m.id, $4
        FROM imagenes i
        JOIN publicaciones p
            ON i.publicacion_id = p.id
        JOIN motivos_denuncia m
            ON m.id = $3
        WHERE i.id = $1
        AND i.fecha_baja IS NULL
        AND p.fecha_baja IS NULL
        AND p.usuario_id <> $2
        ON CONFLICT (denunciante_id, imagen_id)
        DO NOTHING
        RETURNING *`,
        [
            imagenId,
            denuncianteId,
            motivoId,
            justificacion
        ]
    );

    return resultado.rows[0];
}


export async function obtenerPublicacionesDenunciadas() {

    const resultado = await pool.query(
        `SELECT
            p.id,
            p.titulo,
            p.descripcion,
            p.usuario_id,
            u.nombre AS autor,
            COUNT(d.id)::integer AS cantidad_denuncias
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        JOIN imagenes i
            ON i.publicacion_id = p.id
        JOIN denuncias d
            ON d.imagen_id = i.id
        WHERE p.fecha_baja IS NULL
        AND i.fecha_baja IS NULL
        AND d.estado = 'pendiente'
        AND EXISTS (
            SELECT 1
            FROM imagenes i2
            JOIN denuncias d2
                ON d2.imagen_id = i2.id
            WHERE i2.publicacion_id = p.id
            AND i2.fecha_baja IS NULL
            AND d2.estado = 'pendiente'
            GROUP BY i2.id
            HAVING COUNT(DISTINCT d2.denunciante_id) > 3
        )
        GROUP BY p.id, u.nombre
        ORDER BY cantidad_denuncias DESC, p.id`
    );

    return resultado.rows;
}


export async function obtenerDenunciasPorPublicacion(
    publicacionId
) {

    const resultado = await pool.query(
        `SELECT
            d.id,
            d.imagen_id,
            d.justificacion,
            d.estado,
            d.fecha,
            u.nombre AS denunciante,
            m.nombre AS motivo,
            i.imagen_base64,
            i.copyright,
            i.marca_agua
        FROM denuncias d
        JOIN imagenes i
            ON d.imagen_id = i.id
        JOIN publicaciones p
            ON i.publicacion_id = p.id
        JOIN usuarios u
            ON d.denunciante_id = u.id
        JOIN motivos_denuncia m
            ON d.motivo_id = m.id
        WHERE p.id = $1
        AND p.fecha_baja IS NULL
        AND i.fecha_baja IS NULL
        AND d.estado = 'pendiente'
        ORDER BY i.orden, i.id, d.fecha`,
        [publicacionId]
    );

    return resultado.rows;
}


export async function resolverDenunciasPublicacion(
    publicacionId,
    revisorId,
    darDeBaja
) {

    const cliente = await pool.connect();

    try {

        await cliente.query("BEGIN");

        const resultado = await cliente.query(
            `SELECT p.id, p.usuario_id
            FROM publicaciones p
            WHERE p.id = $1
            AND p.fecha_baja IS NULL
            FOR UPDATE`,
            [publicacionId]
        );

        if (!resultado.rowCount) {

            await cliente.query("ROLLBACK");

            return false;

        }

        const publicacion = resultado.rows[0];

        await cliente.query(
            `SELECT id
            FROM usuarios
            WHERE id = $1
            FOR UPDATE`,
            [publicacion.usuario_id]
        );

        const denuncias = await cliente.query(
            `SELECT i.id
            FROM imagenes i
            JOIN denuncias d
                ON d.imagen_id = i.id
            WHERE i.publicacion_id = $1
            AND i.fecha_baja IS NULL
            AND d.estado = 'pendiente'
            GROUP BY i.id
            HAVING COUNT(DISTINCT d.denunciante_id) > 3`,
            [publicacionId]
        );

        if (!denuncias.rowCount) {

            await cliente.query("ROLLBACK");

            return false;

        }

        await cliente.query(
            `UPDATE denuncias d
            SET estado = $1,
                revisor_id = $2,
                fecha_resolucion = CURRENT_TIMESTAMP
            FROM imagenes i
            WHERE d.imagen_id = i.id
            AND i.publicacion_id = $3
            AND d.estado = 'pendiente'`,
            [
                darDeBaja ? "aceptada" : "desestimada",
                revisorId,
                publicacionId
            ]
        );

        if (darDeBaja) {

            await cliente.query(
                `UPDATE publicaciones
                SET fecha_baja = CURRENT_TIMESTAMP,
                    baja_por_moderacion = TRUE
                WHERE id = $1`,
                [publicacionId]
            );

            const infracciones = await cliente.query(
                `SELECT COUNT(*)::integer AS cantidad
                FROM publicaciones
                WHERE usuario_id = $1
                AND baja_por_moderacion = TRUE
                AND fecha_baja IS NOT NULL`,
                [publicacion.usuario_id]
            );

            if (infracciones.rows[0].cantidad >= 3) {

                await cliente.query(
                    `UPDATE usuarios
                    SET fecha_baja = CURRENT_TIMESTAMP
                    WHERE id = $1
                    AND fecha_baja IS NULL`,
                    [publicacion.usuario_id]
                );

            }

        }

        await cliente.query("COMMIT");

        return true;

    } catch (error) {

        await cliente.query("ROLLBACK");

        throw error;

    } finally {

        cliente.release();

    }

}