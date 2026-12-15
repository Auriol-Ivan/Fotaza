import pool from "../config/db.js";

export async function obtenerImagenes() {

    const resultado = await pool.query(
        `SELECT i.*
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`
    );

    return resultado.rows;
}

export async function crearImagen(imagen, usuarioId) {

    const resultado = await pool.query(
        `INSERT INTO imagenes
            (publicacion_id, imagen_base64, orden)
         SELECT
            p.id, $2, $3
         FROM publicaciones p
         WHERE p.id = $1
         AND p.usuario_id = $4
         AND p.fecha_baja IS NULL
         RETURNING *`,
        [
            imagen.publicacion_id,
            imagen.imagen_base64,
            imagen.orden,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function obtenerImagenPorId(id) {

    const resultado = await pool.query(
        `SELECT
            i.*,
            p.usuario_id
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE i.id = $1
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarImagen(id, imagen, usuarioId) {

    const resultado = await pool.query(
        `UPDATE imagenes i
         SET imagen_base64 = $1,
             orden = $2
         FROM publicaciones p
         WHERE i.id = $3
         AND i.publicacion_id = p.id
         AND p.usuario_id = $4
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING i.*`,
        [
            imagen.imagen_base64,
            imagen.orden,
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function eliminarImagen(id, usuarioId) {

    const resultado = await pool.query(
        `UPDATE imagenes i
         SET fecha_baja = CURRENT_TIMESTAMP
         FROM publicaciones p
         WHERE i.id = $1
         AND i.publicacion_id = p.id
         AND p.usuario_id = $2
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING i.*`,
        [
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function actualizarEstadoComentarios(
    id,
    comentariosCerrados,
    usuarioId
) {

    const resultado = await pool.query(
        `UPDATE imagenes i
         SET comentarios_cerrados = $1
         FROM publicaciones p
         WHERE i.id = $2
         AND i.publicacion_id = p.id
         AND p.usuario_id = $3
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING i.id, i.comentarios_cerrados`,
        [
            comentariosCerrados,
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}