import pool from "../config/db.js";

export async function crearEtiqueta(etiqueta) {

    const resultado = await pool.query(
        `INSERT INTO etiquetas
        (nombre)
        VALUES ($1)
        RETURNING *`,
        [etiqueta.nombre]
    );

    return resultado.rows[0];
}

export async function obtenerEtiquetas() {

    const resultado = await pool.query(
        "SELECT * FROM etiquetas"
    );

    return resultado.rows;
}

export async function agregarEtiquetaAPublicacion(
    publicacion_id,
    etiqueta_id
) {

    const resultado = await pool.query(
        `INSERT INTO publicacion_etiqueta
        (publicacion_id, etiqueta_id)
        VALUES ($1, $2)
        RETURNING *`,
        [
            publicacion_id,
            etiqueta_id
        ]
    );

    return resultado.rows[0];
}
export async function obtenerEtiquetaPorNombre(nombre) {

    const resultado = await pool.query(
        `SELECT *
         FROM etiquetas
         WHERE nombre ILIKE $1`,
        [nombre]
    );

    return resultado.rows[0];

}

export async function crearEtiqueta(nombre) {

    const resultado = await pool.query(
        `INSERT INTO etiquetas(nombre)
         VALUES ($1)
         RETURNING *`,
        [nombre]
    );

    return resultado.rows[0];

}

export async function asociarEtiqueta(
    publicacionId,
    etiquetaId
) {

    await pool.query(
        `INSERT INTO publicacion_etiqueta
        (publicacion_id, etiqueta_id)
        VALUES ($1, $2)`,
        [
            publicacionId,
            etiquetaId
        ]
    );

}