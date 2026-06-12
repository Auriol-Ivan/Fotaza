import pool from "../config/db.js";

export async function seguirUsuario(seguidor_id, seguido_id) {

    const resultado = await pool.query(
        `INSERT INTO seguidores
        (seguidor_id, seguido_id)
        VALUES ($1, $2)
        RETURNING *`,
        [
            seguidor_id,
            seguido_id
        ]
    );

    return resultado.rows[0];
}

export async function obtenerSeguidores(usuarioId) {

    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre
         FROM seguidores s
         JOIN usuarios u
            ON s.seguidor_id = u.id
         WHERE s.seguido_id = $1
         AND u.fecha_baja IS NULL`,
        [usuarioId]
    );

    return resultado.rows;
}

export async function obtenerSeguidos(usuarioId) {

    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre
         FROM seguidores s
         JOIN usuarios u
            ON s.seguido_id = u.id
         WHERE s.seguidor_id = $1
         AND u.fecha_baja IS NULL`,
        [usuarioId]
    );

    return resultado.rows;
}

export async function dejarDeSeguir(
    seguidor_id,
    seguido_id
) {

    const resultado = await pool.query(
        `DELETE FROM seguidores
         WHERE seguidor_id = $1
         AND seguido_id = $2
         RETURNING *`,
        [
            seguidor_id,
            seguido_id
        ]
    );

    return resultado.rows[0];
}

export async function existeSeguimiento(
    seguidor_id,
    seguido_id
) {

    const resultado = await pool.query(
        `SELECT *
         FROM seguidores
         WHERE seguidor_id = $1
         AND seguido_id = $2`,
        [
            seguidor_id,
            seguido_id
        ]
    );

    return resultado.rows[0];
}