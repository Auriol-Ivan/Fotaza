import pool from "../config/db.js";

export async function obtenerImagenes() {
    const resultado = await pool.query(
        "SELECT * FROM imagenes WHERE fecha_baja IS NULL"
    );

    return resultado.rows;
}

export async function crearImagen(imagen) {

    const resultado = await pool.query(
        `INSERT INTO imagenes
        (publicacion_id, imagen_base64, orden)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [
            imagen.publicacion_id,
            imagen.imagen_base64,
            imagen.orden,
        ]
    );

    return resultado.rows[0];
}

export async function obtenerImagenPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM imagenes
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarImagen(id, imagen) {

    const resultado = await pool.query(
        `UPDATE imagenes
         SET imagen_base64 = $1,
             orden = $2
         WHERE id = $3
         AND fecha_baja IS NULL
         RETURNING *`,
        [
            imagen.imagen_base64,
            imagen.orden,
            id
        ]
    );

    return resultado.rows[0];
}

export async function eliminarImagen(id) {

    const resultado = await pool.query(
        `UPDATE imagenes
         SET fecha_baja = CURRENT_TIMESTAMP
         WHERE id = $1
         AND fecha_baja IS NULL
         RETURNING *`,
        [id]
    );

    return resultado.rows[0];
}