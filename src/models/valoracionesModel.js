import pool from "../config/db.js";

export async function obtenerValoraciones() {
    const resultado = await pool.query(
        "SELECT * FROM valoraciones"
    );

    return resultado.rows;
}

export async function crearValoracion(valoracion) {

    const resultado = await pool.query(
        `INSERT INTO valoraciones
        (usuario_id, imagen_id, puntuacion)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [
            valoracion.usuario_id,
            valoracion.imagen_id,
            valoracion.puntuacion,
        ]
    );

    return resultado.rows[0];
}

export async function obtenerValoracionPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM valoraciones
         WHERE id = $1`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarValoracion(id, valoracion) {

    const resultado = await pool.query(
        `UPDATE valoraciones
         SET puntuacion = $1
         WHERE id = $2
         RETURNING *`,
        [
            valoracion.puntuacion,
            id
        ]
    );

    return resultado.rows[0];
}

export async function eliminarValoracion(id) {

    const resultado = await pool.query(
        `DELETE FROM valoraciones
         WHERE id = $1`,
        [id]
    );

    return resultado.rows[0];
}

export async function obtenerValoracionPorUsuarioEImagen(
    usuario_id,
    imagen_id
) {

    const resultado = await pool.query(
        `SELECT *
         FROM valoraciones
         WHERE usuario_id = $1
         AND imagen_id = $2`,
        [
            usuario_id,
            imagen_id
        ]
    );

    return resultado.rows[0];
}