import pool from "../config/db.js";

export async function seguirUsuario(seguidor_id, seguido_id) {

    const resultado = await pool.query(
        `INSERT INTO seguidores
            (seguidor_id, seguido_id)
         SELECT seguidor.id, seguido.id
         FROM usuarios seguidor
         INNER JOIN usuarios seguido
            ON seguido.id = $2
         WHERE seguidor.id = $1
         AND seguidor.fecha_baja IS NULL
         AND seguido.fecha_baja IS NULL
         AND seguidor.id <> seguido.id
         ON CONFLICT (seguidor_id, seguido_id)
         DO NOTHING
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
         INNER JOIN usuarios u
            ON s.seguidor_id = u.id
         INNER JOIN usuarios seguido
            ON s.seguido_id = seguido.id
         WHERE s.seguido_id = $1
         AND u.fecha_baja IS NULL
         AND seguido.fecha_baja IS NULL`,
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
         INNER JOIN usuarios u
            ON s.seguido_id = u.id
         INNER JOIN usuarios seguidor
            ON s.seguidor_id = seguidor.id
         WHERE s.seguidor_id = $1
         AND u.fecha_baja IS NULL
         AND seguidor.fecha_baja IS NULL`,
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
        `SELECT s.*
         FROM seguidores s
         INNER JOIN usuarios seguidor
            ON s.seguidor_id = seguidor.id
         INNER JOIN usuarios seguido
            ON s.seguido_id = seguido.id
         WHERE s.seguidor_id = $1
         AND s.seguido_id = $2
         AND seguidor.fecha_baja IS NULL
         AND seguido.fecha_baja IS NULL`,
        [
            seguidor_id,
            seguido_id
        ]
    );

    return resultado.rows[0];
}