import pool from "../config/db.js";

export async function obtenerValoraciones() {

    const resultado = await pool.query(
        `SELECT v.*
         FROM valoraciones v
         INNER JOIN imagenes i
            ON v.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`
    );

    return resultado.rows;
}

export async function crearValoracion(valoracion, usuarioId) {

    const resultado = await pool.query(
        `INSERT INTO valoraciones
            (usuario_id, imagen_id, puntuacion)
         SELECT
            $1, i.id, $3
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE i.id = $2
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         AND p.usuario_id <> $1
         AND $3 BETWEEN 1 AND 5
         ON CONFLICT (usuario_id, imagen_id)
         DO UPDATE SET
            puntuacion = EXCLUDED.puntuacion
         RETURNING *`,
        [
            usuarioId,
            valoracion.imagen_id,
            valoracion.puntuacion
        ]
    );

    return resultado.rows[0];
}

export async function obtenerValoracionPorId(id) {

    const resultado = await pool.query(
        `SELECT v.*
         FROM valoraciones v
         INNER JOIN imagenes i
            ON v.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE v.id = $1
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarValoracion(
    id,
    valoracion,
    usuarioId
) {

    const resultado = await pool.query(
        `UPDATE valoraciones v
         SET puntuacion = $1
         FROM imagenes i
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE v.id = $2
         AND v.usuario_id = $3
         AND v.imagen_id = i.id
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         AND p.usuario_id <> $3
         AND $1 BETWEEN 1 AND 5
         RETURNING v.*`,
        [
            valoracion.puntuacion,
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function eliminarValoracion(id, usuarioId) {

    const resultado = await pool.query(
        `DELETE FROM valoraciones v
         USING imagenes i, publicaciones p
         WHERE v.id = $1
         AND v.usuario_id = $2
         AND v.imagen_id = i.id
         AND i.publicacion_id = p.id
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL
         RETURNING v.*`,
        [
            id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function obtenerValoracionPorUsuarioEImagen(
    usuario_id,
    imagen_id
) {

    const resultado = await pool.query(
        `SELECT v.*
         FROM valoraciones v
         INNER JOIN imagenes i
            ON v.imagen_id = i.id
         INNER JOIN publicaciones p
            ON i.publicacion_id = p.id
         WHERE v.usuario_id = $1
         AND v.imagen_id = $2
         AND i.fecha_baja IS NULL
         AND p.fecha_baja IS NULL`,
        [
            usuario_id,
            imagen_id
        ]
    );

    return resultado.rows[0];
}