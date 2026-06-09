import pool from "../config/db.js";

export async function obtenerUsuarios() {
    const resultado = await pool.query(
        "SELECT * FROM usuarios"
    );

    return resultado.rows;
}