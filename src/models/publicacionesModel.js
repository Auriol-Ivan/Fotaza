import pool from "../config/db.js";

export async function obtenerPublicaciones() {

    const resultado = await pool.query(
        `SELECT
            p.*,
            u.nombre AS autor,
            i.id AS imagen_id,
            i.imagen_base64,
            i.comentarios_cerrados,
            COALESCE(
                ROUND(AVG(v.puntuacion), 1),
                0
            ) AS promedio_valoracion
        FROM publicaciones p
        JOIN usuarios u
            ON p.usuario_id = u.id
        LEFT JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
        LEFT JOIN valoraciones v
            ON i.id = v.imagen_id
        WHERE p.fecha_baja IS NULL
        GROUP BY
            p.id,
            u.nombre,
            i.id,
            i.imagen_base64,
            i.comentarios_cerrados
        ORDER BY p.id`
    );

    return resultado.rows;
}

export async function crearPublicacion(publicacion) {

    const resultado = await pool.query(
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

    return resultado.rows[0];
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

export async function actualizarPublicacion(
    id,
    publicacion,
    usuarioId
) {

    const resultado = await pool.query(
        `UPDATE publicaciones
         SET titulo = $1,
             descripcion = $2
         WHERE id = $3
         AND usuario_id = $4
         AND fecha_baja IS NULL
         RETURNING *`,
        [
            publicacion.titulo,
            publicacion.descripcion,
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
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

export async function buscarPorEtiqueta(nombreEtiqueta) {

    const resultado = await pool.query(
        `SELECT DISTINCT
            p.*,
            i.imagen_base64
         FROM publicaciones p
         JOIN publicacion_etiqueta pe
            ON p.id = pe.publicacion_id
         JOIN etiquetas e
            ON pe.etiqueta_id = e.id
         LEFT JOIN imagenes i
            ON p.id = i.publicacion_id
            AND i.fecha_baja IS NULL
         WHERE e.nombre ILIKE $1
         AND p.fecha_baja IS NULL`,
        [nombreEtiqueta]
    );

    return resultado.rows;
}