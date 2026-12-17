import pool from "../config/db.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

const camposUsuario = `
    id,
    nombre,
    email,
    foto_perfil,
    biografia,
    fecha_registro,
    fecha_baja,
    rol_id
`;

export async function obtenerUsuarios() {

    const resultado = await pool.query(
        `SELECT ${camposUsuario}
         FROM usuarios
         WHERE fecha_baja IS NULL`
    );

    return resultado.rows;
}

export async function crearUsuario(usuario) {

    const passwordHash = await bcrypt.hash(
        usuario.password,
        SALT_ROUNDS
    );

    const resultado = await pool.query(
        `INSERT INTO usuarios
        (nombre, email, password, foto_perfil, biografia, rol_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING ${camposUsuario}`,
        [
            usuario.nombre,
            usuario.email,
            passwordHash,
            usuario.foto_perfil,
            usuario.biografia,
            usuario.rol_id
        ]
    );

    return resultado.rows[0];
}

export async function obtenerUsuarioPorId(id) {

    const resultado = await pool.query(
        `SELECT ${camposUsuario}
         FROM usuarios
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarUsuario(id, usuario) {

    let passwordHash = null;

    if (usuario.password) {
        passwordHash = await bcrypt.hash(
            usuario.password,
            SALT_ROUNDS
        );
    }

    const resultado = await pool.query(
        `UPDATE usuarios
         SET nombre = $1,
             email = $2,
             password = COALESCE($3, password),
             foto_perfil = $4,
             biografia = $5
             WHERE id = $7
             AND rol_id = $6
             AND fecha_baja IS NULL
         WHERE id = $7
         AND fecha_baja IS NULL
         RETURNING ${camposUsuario}`,
        [
            usuario.nombre,
            usuario.email,
            passwordHash,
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
         AND rol_id <> 3
         RETURNING ${camposUsuario}`,
        [id]
    );

    return resultado.rows[0];
}

export async function obtenerUsuarioPorEmail(email) {

    const resultado = await pool.query(
        `SELECT ${camposUsuario}, password
         FROM usuarios
         WHERE email = $1
         AND fecha_baja IS NULL`,
        [email]
    );

    return resultado.rows[0];
}

export async function obtenerPerfilPublico(id) {

    const resultado = await pool.query(
        `SELECT
            id,
            nombre,
            foto_perfil,
            biografia,
            fecha_registro
         FROM usuarios
         WHERE id = $1
         AND fecha_baja IS NULL`,
        [id]
    );

    return resultado.rows[0];
}

export async function actualizarPerfil(id, perfil) {

    const resultado = await pool.query(
        `UPDATE usuarios
         SET nombre = $1,
             biografia = $2,
             foto_perfil = CASE
                 WHEN $3::boolean THEN $4
                 ELSE foto_perfil
             END
         WHERE id = $5
         AND fecha_baja IS NULL
         RETURNING ${camposUsuario}`,
        [
            perfil.nombre,
            perfil.biografia,
            perfil.modificarFoto,
            perfil.foto_perfil,
            id
        ]
    );

    return resultado.rows[0];
}

export async function existeEmail(email) {

    const resultado = await pool.query(
        `SELECT EXISTS (
            SELECT 1
            FROM usuarios
            WHERE LOWER(email) = LOWER($1)
        ) AS existe`,
        [email]
    );

    return resultado.rows[0].existe;
}

export async function obtenerUsuariosAdministracion(busqueda = "") {

    const resultado = await pool.query(
        `SELECT
            id,
            nombre,
            email,
            fecha_registro,
            rol_id
         FROM usuarios
         WHERE fecha_baja IS NULL
         AND (
             nombre ILIKE $1
             OR email ILIKE $1
         )
         ORDER BY rol_id DESC, nombre ASC, id ASC`,
        [`%${busqueda}%`]
    );

    return resultado.rows;
}

export async function actualizarRolUsuario(id, rolId) {

    const resultado = await pool.query(
        `UPDATE usuarios
         SET rol_id = $2
         WHERE id = $1
         AND fecha_baja IS NULL
         AND rol_id IN (1, 2)
         AND $2 IN (1, 2)
         RETURNING id, nombre, email, rol_id`,
        [id, rolId]
    );

    return resultado.rows[0];
}