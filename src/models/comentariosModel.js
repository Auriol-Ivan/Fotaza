import pool from "../config/db.js";

export async function obtenerComentarios() {
    const resultado = await pool.query(
        "SELECT * FROM comentarios WHERE fecha_baja IS NULL"
    );

    return resultado.rows;
}

export async function crearComentario(comentario) {

    const resultado = await pool.query(
        `INSERT INTO comentarios
        (publicacion_id, usuario_id, comentario)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [
            comentario.publicacion_id,
            comentario.usuario_id,
            comentario.comentario,
        ]
    );

    return resultado.rows[0];
}

export async function obtenerComentarioPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM comentarios
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarComentario(id, comentario) {

    const resultado = await pool.query(
        `UPDATE comentarios
         SET comentario = $1
         WHERE id = $2
         RETURNING *`,
        [
            comentario.comentario,
            id
        ]
    );

    return resultado.rows[0];
}

export async function eliminarComentario(id) {

    const resultado = await pool.query(
        `UPDATE comentarios
         SET fecha_baja = CURRENT_TIMESTAMP
         WHERE id = $1
         AND fecha_baja IS NULL
         RETURNING *`,
        [id]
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
         JOIN usuarios u
            ON c.usuario_id = u.id
         WHERE c.publicacion_id = $1
         AND c.fecha_baja IS NULL
         ORDER BY c.fecha`,
        [publicacionId]
    );

    return resultado.rows;
}