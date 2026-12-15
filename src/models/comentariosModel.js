import pool from "../config/db.js";

export async function obtenerComentarios() {

    const resultado = await pool.query(
        `SELECT c.*
         FROM comentarios c
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`
    );

    return resultado.rows;
}

export async function crearComentario(comentario, usuarioId) {

    const resultado = await pool.query(
        `INSERT INTO comentarios
            (imagen_id, usuario_id, comentario)
         SELECT
            i.id, $2, $3
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE i.id = $1
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         AND i.comentarios_cerrados = FALSE
         RETURNING *`,
        [
            comentario.imagen_id,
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
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE c.id = $1
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarComentario(id, comentario, usuarioId) {

    const resultado = await pool.query(
        `UPDATE comentarios c
         SET comentario = $1
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE c.id = $2
         AND c.usuario_id = $3
         AND c.imagen_id = i.id
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         AND i.comentarios_cerrados = FALSE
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
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE c.id = $1
         AND c.usuario_id = $2
         AND c.imagen_id = i.id
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING c.*`,
        [
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function obtenerComentariosPorImagen(imagenId) {

    const resultado = await pool.query(
        `SELECT
            c.*,
            u.nombre
         FROM comentarios c
         INNER JOIN usuarios u
            ON c.usuario_id = u.id
         INNER JOIN imagenes i
            ON c.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE c.imagen_id = $1
         AND c.fecha_baja IS NULL
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         ORDER BY c.fecha, c.id`,
        [imagenId]
    );

    return resultado.rows;
}