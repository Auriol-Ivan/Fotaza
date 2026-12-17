import pool from "../config/db.js";

export async function crearInteres(imagenId, usuarioId) {
    const resultado = await pool.query(`
        INSERT INTO intereses (imagen_id, usuario_id)
        SELECT i.id, $2
        FROM imagenes i
        JOIN publicaciones p ON p.id = i.publicacion_id
        JOIN usuarios u ON u.id = p.usuario_id
        WHERE i.id = $1
          AND i.fecha_baja IS NULL
          AND p.fecha_baja IS NULL
          AND u.fecha_baja IS NULL
          AND p.usuario_id <> $2
        ON CONFLICT (usuario_id, imagen_id)
        DO NOTHING
        RETURNING *
    `, [imagenId, usuarioId]);

    return resultado.rows[0];
}

export async function obtenerInteresPorUsuarioEImagen(usuarioId, imagenId) {
    const resultado = await pool.query(`
        SELECT *
        FROM intereses
        WHERE usuario_id = $1
          AND imagen_id = $2
    `, [usuarioId, imagenId]);

    return resultado.rows[0];
}

export async function obtenerConversaciones(usuarioId) {
    const resultado = await pool.query(`
        SELECT
            it.id,
            it.imagen_id,
            it.usuario_id AS interesado_id,
            interesado.nombre AS interesado,
            p.usuario_id AS autor_id,
            autor.nombre AS autor,
            p.id AS publicacion_id,
            p.titulo,
            it.fecha
        FROM intereses it
        JOIN imagenes i ON i.id = it.imagen_id
        JOIN publicaciones p ON p.id = i.publicacion_id
        JOIN usuarios interesado ON interesado.id = it.usuario_id
        JOIN usuarios autor ON autor.id = p.usuario_id
        WHERE (it.usuario_id = $1 OR p.usuario_id = $1)
          AND i.fecha_baja IS NULL
          AND p.fecha_baja IS NULL
          AND interesado.fecha_baja IS NULL
          AND autor.fecha_baja IS NULL
        ORDER BY it.fecha DESC, it.id DESC
    `, [usuarioId]);

    return resultado.rows;
}

export async function obtenerConversacionPorId(interesId, usuarioId) {
    const resultado = await pool.query(`
        SELECT
            it.id,
            it.imagen_id,
            it.usuario_id AS interesado_id,
            interesado.nombre AS interesado,
            p.usuario_id AS autor_id,
            autor.nombre AS autor,
            p.id AS publicacion_id,
            p.titulo,
            it.fecha
        FROM intereses it
        JOIN imagenes i ON i.id = it.imagen_id
        JOIN publicaciones p ON p.id = i.publicacion_id
        JOIN usuarios interesado ON interesado.id = it.usuario_id
        JOIN usuarios autor ON autor.id = p.usuario_id
        WHERE it.id = $1
          AND (it.usuario_id = $2 OR p.usuario_id = $2)
          AND i.fecha_baja IS NULL
          AND p.fecha_baja IS NULL
          AND interesado.fecha_baja IS NULL
          AND autor.fecha_baja IS NULL
    `, [interesId, usuarioId]);

    return resultado.rows[0];
}