import pool from "../config/db.js";

export async function obtenerMotivosDenuncia() {

    const resultado = await pool.query(
        `SELECT id, nombre
         FROM motivos_denuncia
         ORDER BY id`
    );

    return resultado.rows;
}

export async function crearDenunciaComentario(
    comentarioId,
    denuncianteId,
    motivoId,
    justificacion
) {

    const resultado = await pool.query(
        `INSERT INTO denuncias_comentarios
            (comentario_id, denunciante_id, motivo_id, justificacion)
         SELECT c.id, $2, m.id, $4
         FROM comentarios c
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         INNER JOIN motivos_denuncia m
            ON m.id = $3
         WHERE c.id = $1
         AND c.usuario_id <> $2
         AND c.usuario_id <> p.usuario_id
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         ON CONFLICT (comentario_id, denunciante_id)
         DO NOTHING
         RETURNING *`,
        [
            comentarioId,
            denuncianteId,
            motivoId,
            justificacion
        ]
    );

    return resultado.rows[0];
}

export async function obtenerDenunciasComentariosPorPropietario(usuarioId) {

    const resultado = await pool.query(
        `SELECT
            d.id,
            d.comentario_id,
            d.justificacion,
            d.estado,
            d.fecha,
            d.fecha_resolucion,
            c.comentario,
            c.usuario_id AS autor_comentario_id,
            autor.nombre AS autor_comentario,
            denunciante.nombre AS denunciante,
            m.nombre AS motivo,
            i.id AS imagen_id,
            p.id AS publicacion_id,
            p.titulo AS publicacion
         FROM denuncias_comentarios d
         INNER JOIN comentarios c
            ON d.comentario_id = c.id
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         INNER JOIN usuarios autor
            ON c.usuario_id = autor.id
         INNER JOIN usuarios denunciante
            ON d.denunciante_id = denunciante.id
         INNER JOIN motivos_denuncia m
            ON d.motivo_id = m.id
         WHERE p.usuario_id = $1
         AND d.estado = 'pendiente'
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         ORDER BY p.id, i.id, c.id, d.fecha DESC`,
        [usuarioId]
    );

    return resultado.rows;
}

export async function aceptarDenunciaComentario(denunciaId, usuarioId) {

    const cliente = await pool.connect();

    try {

        await cliente.query("BEGIN");

        const resultado = await cliente.query(
            `SELECT c.id AS comentario_id
             FROM denuncias_comentarios d
             INNER JOIN comentarios c
                ON d.comentario_id = c.id
             INNER JOIN imagenes i
                ON c.imagen_id = i.id
             INNER JOIN publicaciones p
                ON i.publicacion_id = p.id
             WHERE d.id = $1
             AND p.usuario_id = $2
             AND d.estado = 'pendiente'
             AND c.usuario_id <> p.usuario_id
             AND c.fecha_baja IS NULL
             AND i.fecha_baja IS NULL
             AND p.fecha_baja IS NULL
             FOR UPDATE OF c`,
            [denunciaId, usuarioId]
        );

        if (!resultado.rows.length) {

            await cliente.query("ROLLBACK");

            return false;
        }

        const comentarioId = resultado.rows[0].comentario_id;

        await cliente.query(
            `UPDATE comentarios
             SET fecha_baja = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [comentarioId]
        );

        await cliente.query(
            `UPDATE denuncias_comentarios
             SET estado = 'aceptada',
                 fecha_resolucion = CURRENT_TIMESTAMP
             WHERE comentario_id = $1
             AND estado = 'pendiente'`,
            [comentarioId]
        );

        await cliente.query("COMMIT");

        return true;

    } catch (error) {

        await cliente.query("ROLLBACK");

        throw error;

    } finally {

        cliente.release();

    }
}

export async function desestimarDenunciaComentario(denunciaId, usuarioId) {

    const resultado = await pool.query(
        `UPDATE denuncias_comentarios d
         SET estado = 'desestimada',
             fecha_resolucion = CURRENT_TIMESTAMP
         FROM comentarios c
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE d.id = $1
         AND d.comentario_id = c.id
         AND p.usuario_id = $2
         AND d.estado = 'pendiente'
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING d.id`,
        [denunciaId, usuarioId]
    );

    return resultado.rowCount > 0;
}