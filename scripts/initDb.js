import dotenv from "dotenv";
import pg from "pg";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

dotenv.config();

const { Client } = pg;

const archivoBackup = fileURLToPath(
    new URL("../fotaza2_backup.sql", import.meta.url)
);

const comandoPsql = process.env.PSQL_PATH || "psql";

async function inicializarBaseDeDatos() {

    if (!process.env.DATABASE_URL) {
        throw new Error(
            "DATABASE_URL no está configurada en el archivo .env"
        );
    }

    if (!existsSync(archivoBackup)) {
        throw new Error(
            "No se encontró el archivo fotaza2_backup.sql"
        );
    }

    // Comprobar disponibilidad de psql.
    const version = spawnSync(
        comandoPsql,
        ["--version"],
        { encoding: "utf8" }
    );

    if (version.error || version.status !== 0) {
        throw new Error(
            "No se encontró psql. Agregalo al PATH o configurá PSQL_PATH en .env"
        );
    }

    const conexion = new URL(process.env.DATABASE_URL);

    const nombreBase = decodeURIComponent(
        conexion.pathname.slice(1)
    );

    if (!nombreBase || nombreBase === "postgres") {
        throw new Error(
            "Configurá una base de datos específica para Fotaza"
        );
    }

    // Conectar a la base administrativa de PostgreSQL.
    const conexionAdmin = new URL(conexion);
    conexionAdmin.pathname = "/postgres";

    const clienteAdmin = new Client({
        connectionString: conexionAdmin.toString(),
        ssl: false
    });

    await clienteAdmin.connect();

    try {

        const resultado = await clienteAdmin.query(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            [nombreBase]
        );

        if (resultado.rowCount === 0) {

            console.log("Creando base de datos...");

            const nombreSeguro =
                '"' + nombreBase.replace(/"/g, '""') + '"';

            await clienteAdmin.query(
                `CREATE DATABASE ${nombreSeguro}`
            );

        } else {

            console.log("La base de datos ya existe.");

        }

    } finally {

        await clienteAdmin.end();

    }

    // Evitar restaurar sobre una base que contiene información.
    const cliente = new Client({
        connectionString: conexion.toString(),
        ssl: false
    });

    await cliente.connect();

    try {

        const resultado = await cliente.query(`
            SELECT EXISTS (
                SELECT 1
                FROM pg_class c
                JOIN pg_namespace n
                    ON n.oid = c.relnamespace
                WHERE n.nspname NOT IN (
                    'pg_catalog',
                    'information_schema'
                )
                AND n.nspname NOT LIKE 'pg_%'
                AND c.relkind IN ('r', 'p', 'v', 'm', 'S', 'f')
            ) AS contiene_objetos
        `);

        if (resultado.rows[0].contiene_objetos) {

            throw new Error(
                "La base de datos ya contiene objetos. " +
                "Se canceló la restauración para proteger los datos existentes."
            );

        }

    } finally {

        await cliente.end();

    }

    console.log("Restaurando el backup de Fotaza...");

    const restauracion = spawnSync(
        comandoPsql,
        [
            "--no-psqlrc",
            "--no-password",
            "--set=ON_ERROR_STOP=1",
            "--single-transaction",
            "--file", archivoBackup
        ],
        {
            stdio: "inherit",

            env: {
                ...process.env,
                PGHOST: conexion.hostname,
                PGPORT: conexion.port || "5432",
                PGUSER: decodeURIComponent(conexion.username),
                PGPASSWORD: decodeURIComponent(conexion.password),
                PGDATABASE: nombreBase,
                PGSSLMODE: "disable",
                PGCLIENTENCODING: "UTF8"
            }
        }
    );

    if (restauracion.error || restauracion.status !== 0) {

        throw new Error(
            "No se pudo restaurar el backup de Fotaza"
        );

    }

    console.log("");
    console.log("Base de datos inicializada correctamente.");
    console.log("Ya podés iniciar Fotaza con npm start.");

}

inicializarBaseDeDatos().catch(error => {

    console.error("Error de inicialización:", error.message);

    process.exitCode = 1;

});