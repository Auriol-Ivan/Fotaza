import pool from "../config/db.js";

export async function obtenerPublicaciones() {
    const resultado = await pool.query(
        "SELECT * FROM publicaciones WHERE fecha_baja IS NULL"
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

export async function actualizarPublicacion(id, publicacion) {

    const resultado = await pool.query(
        `UPDATE publicaciones
         SET titulo = $1,
             descripcion = $2
         WHERE id = $3
         AND fecha_baja IS NULL
         RETURNING *`,
        [
            publicacion.titulo,
            publicacion.descripcion,
            id
        ]
    );

    return resultado.rows[0];
}

export async function eliminarPublicacion(id) {

    const resultado = await pool.query(
        `UPDATE publicaciones
         SET fecha_baja = CURRENT_TIMESTAMP
         WHERE id = $1
         AND fecha_baja IS NULL
         RETURNING *`,
        [id]
    );

    return resultado.rows[0];
}

export async function buscarPorEtiqueta(nombreEtiqueta) {

    const resultado = await pool.query(
        `SELECT DISTINCT p.*
         FROM publicaciones p
         JOIN publicacion_etiqueta pe
            ON p.id = pe.publicacion_id
         JOIN etiquetas e
            ON pe.etiqueta_id = e.id
         WHERE e.nombre ILIKE $1
         AND p.fecha_baja IS NULL`,
        [nombreEtiqueta]
    );

    return resultado.rows;
}