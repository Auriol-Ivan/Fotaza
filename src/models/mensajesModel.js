import pool from "../config/db.js";

export async function obtenerMensajesPorInteres(interesId, usuarioId) {
    const resultado = await pool.query(`
        SELECT
            m.id,
            m.interes_id,
            m.remitente_id,
            u.nombre AS remitente,
            m.contenido,
            m.leido,
            m.fecha
        FROM mensajes m
        JOIN usuarios u ON u.id = m.remitente_id
        JOIN intereses it ON it.id = m.interes_id
        JOIN imagenes i ON i.id = it.imagen_id
        JOIN publicaciones p ON p.id = i.publicacion_id
        WHERE m.interes_id = $1
          AND (it.usuario_id = $2 OR p.usuario_id = $2)
          AND i.fecha_baja IS NULL
          AND p.fecha_baja IS NULL
        ORDER BY m.fecha ASC, m.id ASC
    `, [interesId, usuarioId]);

    return resultado.rows;
}

export async function crearMensaje(interesId, usuarioId, contenido) {
    const resultado = await pool.query(`
        INSERT INTO mensajes (
            interes_id,
            remitente_id,
            contenido
        )
        SELECT it.id, $2, $3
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
        RETURNING *
    `, [interesId, usuarioId, contenido]);

    return resultado.rows[0];
}

export async function marcarMensajesComoLeidos(interesId, usuarioId) {
    const resultado = await pool.query(`
        UPDATE mensajes m
        SET leido = TRUE
        FROM intereses it
        JOIN imagenes i ON i.id = it.imagen_id
        JOIN publicaciones p ON p.id = i.publicacion_id
        WHERE m.interes_id = it.id
          AND it.id = $1
          AND (it.usuario_id = $2 OR p.usuario_id = $2)
          AND m.remitente_id <> $2
          AND m.leido = FALSE
          AND i.fecha_baja IS NULL
          AND p.fecha_baja IS NULL
    `, [interesId, usuarioId]);

    return resultado.rowCount;
}