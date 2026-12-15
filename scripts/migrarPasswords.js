import bcrypt from "bcrypt";
import pool from "../src/config/db.js";

const SALT_ROUNDS = 12;

async function migrarPasswords() {

    let cliente;

    try {

        cliente = await pool.connect();

        await cliente.query("BEGIN");

        const resultado = await cliente.query(
            "SELECT id, password FROM usuarios FOR UPDATE"
        );

        let migrados = 0;
        let omitidos = 0;

        for (const usuario of resultado.rows) {

            const esHashBcrypt =
                /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/
                    .test(usuario.password);

            if (esHashBcrypt) {
                omitidos++;
                continue;
            }

            if (Buffer.byteLength(usuario.password, "utf8") > 72) {
                throw new Error(
                    `La contraseña del usuario ${usuario.id} supera el límite de bcrypt`
                );
            }

            const passwordHash = await bcrypt.hash(
                usuario.password,
                SALT_ROUNDS
            );

            await cliente.query(
                `UPDATE usuarios
                 SET password = $1
                 WHERE id = $2`,
                [passwordHash, usuario.id]
            );

            migrados++;
        }

        await cliente.query("COMMIT");

        console.log("Migración completada correctamente.");
        console.log(`Contraseñas migradas: ${migrados}`);
        console.log(`Contraseñas omitidas: ${omitidos}`);

    } catch (error) {

        if (cliente) {
            await cliente.query("ROLLBACK");
        }

        console.error("Error durante la migración:", error);
        process.exitCode = 1;

    } finally {

        if (cliente) {
            cliente.release();
        }

        await pool.end();
    }
}

migrarPasswords();