import pool from "../config/db.js";


export async function crearColeccion(usuarioId, nombre) {

    const resultado = await pool.query(`
        INSERT INTO colecciones (
            usuario_id,
            nombre
        )
        VALUES ($1, $2)
        ON CONFLICT (usuario_id, nombre)
        DO NOTHING
        RETURNING *
    `, [usuarioId, nombre]);

    return resultado.rows[0];

}


export async function obtenerColecciones(usuarioId) {

    const resultado = await pool.query(`
        SELECT
            c.id,
            c.nombre,
            c.fecha,
            COUNT(p.id)::integer AS cantidad_publicaciones
        FROM colecciones c
        LEFT JOIN coleccion_publicacion cp
            ON cp.coleccion_id = c.id
        LEFT JOIN publicaciones p
            ON p.id = cp.publicacion_id
            AND p.fecha_baja IS NULL
            AND EXISTS (
                SELECT 1
                FROM usuarios u
                WHERE u.id = p.usuario_id
                    AND u.fecha_baja IS NULL
            )
        WHERE c.usuario_id = $1
        GROUP BY c.id
        ORDER BY c.nombre, c.id
    `, [usuarioId]);

    return resultado.rows;

}


export async function obtenerColeccionPorId(coleccionId, usuarioId) {

    const resultado = await pool.query(`
        SELECT *
        FROM colecciones
        WHERE id = $1
            AND usuario_id = $2
    `, [coleccionId, usuarioId]);

    return resultado.rows[0];

}


export async function renombrarColeccion(coleccionId, usuarioId, nombre) {

    const resultado = await pool.query(`
        UPDATE colecciones
        SET nombre = $3
        WHERE id = $1
            AND usuario_id = $2
        RETURNING *
    `, [coleccionId, usuarioId, nombre]);

    return resultado.rows[0];

}


export async function eliminarColeccion(coleccionId, usuarioId) {

    const resultado = await pool.query(`
        DELETE FROM colecciones
        WHERE id = $1
            AND usuario_id = $2
        RETURNING *
    `, [coleccionId, usuarioId]);

    return resultado.rows[0];

}


export async function agregarPublicacionAColeccion(
    coleccionId,
    publicacionId,
    usuarioId
) {

    const resultado = await pool.query(`
        INSERT INTO coleccion_publicacion (
            coleccion_id,
            publicacion_id
        )
        SELECT c.id, p.id
        FROM colecciones c
        CROSS JOIN publicaciones p
        INNER JOIN usuarios u
            ON u.id = p.usuario_id
        WHERE c.id = $1
            AND p.id = $2
            AND c.usuario_id = $3
            AND p.fecha_baja IS NULL
            AND u.fecha_baja IS NULL
        ON CONFLICT (coleccion_id, publicacion_id)
        DO NOTHING
        RETURNING *
    `, [coleccionId, publicacionId, usuarioId]);

    return resultado.rows[0];

}


export async function quitarPublicacionDeColeccion(
    coleccionId,
    publicacionId,
    usuarioId
) {

    const resultado = await pool.query(`
        DELETE FROM coleccion_publicacion cp
        USING colecciones c
        WHERE cp.coleccion_id = c.id
            AND cp.coleccion_id = $1
            AND cp.publicacion_id = $2
            AND c.usuario_id = $3
        RETURNING cp.*
    `, [coleccionId, publicacionId, usuarioId]);

    return resultado.rows[0];

}


export async function obtenerPublicacionesDeColeccion(
    coleccionId,
    usuarioId
) {

    const resultado = await pool.query(`
        SELECT
            p.id AS publicacion_id,
            p.titulo,
            p.descripcion,
            p.usuario_id AS autor_id,
            u.nombre AS autor,
            p.fecha_publicacion,
            cp.fecha AS fecha_guardado
        FROM coleccion_publicacion cp
        INNER JOIN colecciones c
            ON c.id = cp.coleccion_id
        INNER JOIN publicaciones p
            ON p.id = cp.publicacion_id
        INNER JOIN usuarios u
            ON u.id = p.usuario_id
        WHERE c.id = $1
            AND c.usuario_id = $2
            AND p.fecha_baja IS NULL
            AND u.fecha_baja IS NULL
        ORDER BY cp.fecha DESC, p.id DESC
    `, [coleccionId, usuarioId]);

    return resultado.rows;

}


export async function existePublicacionEnColeccion(
    coleccionId,
    publicacionId,
    usuarioId
) {

    const resultado = await pool.query(`
        SELECT cp.*
        FROM coleccion_publicacion cp
        INNER JOIN colecciones c
            ON c.id = cp.coleccion_id
        WHERE cp.coleccion_id = $1
            AND cp.publicacion_id = $2
            AND c.usuario_id = $3
    `, [coleccionId, publicacionId, usuarioId]);

    return resultado.rows[0];

}