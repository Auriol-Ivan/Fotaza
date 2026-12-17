import pool from "../config/db.js";


export async function agregarFavorito(usuarioId, publicacionId) {

    const resultado = await pool.query(`
        INSERT INTO favoritos (
            usuario_id,
            publicacion_id
        )
        SELECT $1, p.id
        FROM publicaciones p
        INNER JOIN usuarios u
            ON u.id = p.usuario_id
        WHERE p.id = $2
            AND p.fecha_baja IS NULL
            AND u.fecha_baja IS NULL
        ON CONFLICT (usuario_id, publicacion_id)
        DO NOTHING
        RETURNING *
    `, [usuarioId, publicacionId]);

    return resultado.rows[0];

}


export async function quitarFavorito(usuarioId, publicacionId) {

    const resultado = await pool.query(`
        DELETE FROM favoritos
        WHERE usuario_id = $1
            AND publicacion_id = $2
        RETURNING *
    `, [usuarioId, publicacionId]);

    return resultado.rows[0];

}


export async function existeFavorito(usuarioId, publicacionId) {

    const resultado = await pool.query(`
        SELECT *
        FROM favoritos
        WHERE usuario_id = $1
            AND publicacion_id = $2
    `, [usuarioId, publicacionId]);

    return resultado.rows[0];

}


export async function obtenerFavoritos(usuarioId) {

    const resultado = await pool.query(`
        SELECT
            f.publicacion_id,
            f.fecha AS fecha_favorito,
            p.titulo,
            p.descripcion,
            p.usuario_id AS autor_id,
            u.nombre AS autor,
            p.fecha_publicacion
        FROM favoritos f
        INNER JOIN publicaciones p
            ON p.id = f.publicacion_id
        INNER JOIN usuarios u
            ON u.id = p.usuario_id
        WHERE f.usuario_id = $1
            AND p.fecha_baja IS NULL
            AND u.fecha_baja IS NULL
        ORDER BY f.fecha DESC, p.id DESC
    `, [usuarioId]);

    return resultado.rows;

}


export async function obtenerIdsFavoritos(usuarioId) {

    const resultado = await pool.query(`
        SELECT publicacion_id
        FROM favoritos
        WHERE usuario_id = $1
    `, [usuarioId]);

    return resultado.rows.map(
        fila => fila.publicacion_id
    );

}