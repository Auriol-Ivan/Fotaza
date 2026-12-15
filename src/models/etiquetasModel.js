
import pool from "../config/db.js";

function normalizarNombreEtiqueta(nombre) {

    if (typeof nombre !== "string") {
        throw new Error("El nombre de la etiqueta debe ser un texto");
    }

    const nombreNormalizado = nombre.trim().toLowerCase();

    if (nombreNormalizado.length === 0) {
        throw new Error("El nombre de la etiqueta no puede estar vacío");
    }

    if ([...nombreNormalizado].length > 50) {
        throw new Error("El nombre de la etiqueta no puede superar los 50 caracteres");
    }

    return nombreNormalizado;
}

export async function crearEtiqueta(etiqueta) {

    const nombre = normalizarNombreEtiqueta(etiqueta?.nombre);

    const resultado = await pool.query(
        `INSERT INTO etiquetas
        (nombre)
        VALUES ($1)
        ON CONFLICT (nombre)
        DO UPDATE SET nombre = EXCLUDED.nombre
        RETURNING *`,
        [nombre]
    );

    return resultado.rows[0];
}

export async function obtenerEtiquetas() {

    const resultado = await pool.query(
        "SELECT * FROM etiquetas"
    );

    return resultado.rows;
}

export async function obtenerEtiquetaPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM etiquetas
         WHERE id = $1`,
        [id]
    );

    return resultado.rows[0];
}

export async function agregarEtiquetaAPublicacion(
    publicacion_id,
    etiqueta_id,
    usuarioId
) {

    const resultado = await pool.query(
        `INSERT INTO publicacion_etiqueta
            (publicacion_id, etiqueta_id)
         SELECT p.id, e.id
         FROM publicaciones p
         INNER JOIN etiquetas e ON e.id = $2
         WHERE p.id = $1
         AND p.usuario_id = $3
         AND p.fecha_baja IS NULL
         ON CONFLICT (publicacion_id, etiqueta_id)
         DO NOTHING
         RETURNING *`,
        [
            publicacion_id,
            etiqueta_id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function existeAsociacionEtiqueta(
    publicacion_id,
    etiqueta_id,
    usuarioId
) {

    const resultado = await pool.query(
        `SELECT pe.*
         FROM publicacion_etiqueta pe
         INNER JOIN publicaciones p
            ON pe.publicacion_id = p.id
         WHERE pe.publicacion_id = $1
         AND pe.etiqueta_id = $2
         AND p.usuario_id = $3
         AND p.fecha_baja IS NULL`,
        [
            publicacion_id,
            etiqueta_id,
            usuarioId
        ]
    );

    return resultado.rows[0];
}

export async function obtenerEtiquetaPorNombre(nombre) {

    const nombreNormalizado = normalizarNombreEtiqueta(nombre);

    const resultado = await pool.query(
        `SELECT *
         FROM etiquetas
         WHERE nombre = $1`,
        [nombreNormalizado]
    );

    return resultado.rows[0];
}
