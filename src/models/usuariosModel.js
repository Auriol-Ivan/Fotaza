import pool from "../config/db.js";

export async function obtenerUsuarios() {
    const resultado = await pool.query(
        "SELECT * FROM usuarios WHERE fecha_baja IS NULL"
    );

    return resultado.rows;
}

export async function crearUsuario(usuario) {

    const resultado = await pool.query(
        `INSERT INTO usuarios
        (nombre, email, password, foto_perfil, biografia, rol_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            usuario.nombre,
            usuario.email,
            usuario.password,
            usuario.foto_perfil,
            usuario.biografia,
            usuario.rol_id
        ]
    );

    return resultado.rows[0];
}

export async function obtenerUsuarioPorId(id) {

    const resultado = await pool.query(
        `SELECT *
         FROM usuarios
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarUsuario(id, usuario) {

    const resultado = await pool.query(
        `UPDATE usuarios
         SET nombre = $1,
             email = $2,
             password = $3,
             foto_perfil = $4,
             biografia = $5,
             rol_id = $6
         WHERE id = $7
         RETURNING *`,
        [
            usuario.nombre,
            usuario.email,
            usuario.password,
            usuario.foto_perfil,
            usuario.biografia,
            usuario.rol_id,
            id
        ]
    );

    return resultado.rows[0];
}

export async function eliminarUsuario(id) {

    const resultado = await pool.query(
        `UPDATE usuarios
         SET fecha_baja = CURRENT_TIMESTAMP
         WHERE id = $1
         AND fecha_baja IS NULL
         RETURNING *`,
        [id]
    );

    return resultado.rows[0];
}

export async function obtenerUsuarioPorEmail(email) {

    const resultado = await pool.query(
        `SELECT *
         FROM usuarios
         WHERE email = $1
         AND fecha_baja IS NULL`,
        [email]
    );

    return resultado.rows[0];
}