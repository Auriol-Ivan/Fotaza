import pool from "../config/db.js";

export async function obtenerComentarios() {

    const resultado = await pool.query(
        `SELECT c.*
         FROM comentarios c
         INNER JOIN publicaciones p
            ON c.publicacion_id = p.id
         WHERE c.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`
    );

    return resultado.rows;
}

export async function crearComentario(comentario, usuarioId) {

    const resultado = await pool.query(
        `INSERT INTO comentarios
            (publicacion_id, usuario_id, comentario)
         SELECT
            p.id, $2, $3
         FROM publicaciones p
         WHERE p.id = $1
         AND p.fecha_baja IS NULL
         RETURNING *`,
        [
            comentario.publicacion_id,
            usuarioId,
            comentario.comentario
        ]
    );

    return resultado.rows[0];
}

export async function obtenerComentarioPorId(id) {

    const resultado = await pool.query(
        `SELECT c.*
         FROM comentarios c
         INNER JOIN publicaciones p
            ON c.publicacion_id = p.id
         WHERE c.id = $1
         AND c.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarComentario(id, comentario, usuarioId) {

    const resultado = await pool.query(
        `UPDATE comentarios c
         SET comentario = $1
         FROM publicaciones p
         WHERE c.id = $2
         AND c.usuario_id = $3
         AND c.publicacion_id = p.id
         AND c.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING c.*`,
        [
            comentario.comentario,
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function eliminarComentario(id, usuarioId) {

    const resultado = await pool.query(
        `UPDATE comentarios c
         SET fecha_baja = CURRENT_TIMESTAMP
         FROM publicaciones p
         WHERE c.id = $1
         AND c.usuario_id = $2
         AND c.publicacion_id = p.id
         AND c.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING c.*`,
        [
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function obtenerComentariosPorPublicacion(
    publicacionId
) {

    const resultado = await pool.query(
        `SELECT
            c.*,
            u.nombre
         FROM comentarios c
         INNER JOIN usuarios u
            ON c.usuario_id = u.id
         INNER JOIN publicaciones p
            ON c.publicacion_id = p.id
         WHERE c.publicacion_id = $1
         AND c.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         ORDER BY c.fecha`,
        [publicacionId]
    );

    return resultado.rows;
}