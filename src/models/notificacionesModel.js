import pool from "../config/db.js";

export async function crearNotificacion(usuarioId, actorId, tipo, mensaje) {
    const resultado = await pool.query(`
        INSERT INTO notificaciones (
            usuario_id,
            actor_id,
            tipo,
            mensaje
        )
        SELECT u.id, $2, $3, $4
        FROM usuarios u
        WHERE u.id = $1
          AND u.fecha_baja IS NULL
          AND u.id <> $2
        RETURNING *
    `, [usuarioId, actorId, tipo, mensaje]);

    return resultado.rows[0];
}

export async function obtenerNotificaciones(usuarioId) {
    const resultado = await pool.query(`
        SELECT
            n.id,
            n.usuario_id,
            n.actor_id,
            u.nombre AS actor,
            n.tipo,
            n.mensaje,
            n.leida,
            n.fecha
        FROM notificaciones n
        LEFT JOIN usuarios u ON u.id = n.actor_id
        WHERE n.usuario_id = $1
        ORDER BY n.fecha DESC, n.id DESC
    `, [usuarioId]);

    return resultado.rows;
}

export async function contarNotificacionesNoLeidas(usuarioId) {
    const resultado = await pool.query(`
        SELECT COUNT(*)::integer AS cantidad
        FROM notificaciones
        WHERE usuario_id = $1
          AND leida IS NOT TRUE
    `, [usuarioId]);

    return resultado.rows[0].cantidad;
}

export async function marcarNotificacionComoLeida(id, usuarioId) {
    const resultado = await pool.query(`
        UPDATE notificaciones
        SET leida = TRUE
        WHERE id = $1
          AND usuario_id = $2
        RETURNING *
    `, [id, usuarioId]);

    return resultado.rows[0];
}

export async function marcarTodasComoLeidas(usuarioId) {
    const resultado = await pool.query(`
        UPDATE notificaciones
        SET leida = TRUE
        WHERE usuario_id = $1
          AND leida IS NOT TRUE
    `, [usuarioId]);

    return resultado.rowCount;
}