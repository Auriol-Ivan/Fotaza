import {
    obtenerUsuarios,
    crearUsuario,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario,
    existeEmail,
    obtenerUsuariosAdministracion,
    actualizarRolUsuario
} from "../models/usuariosModel.js";

import {
    responderError
} from "../middlewares/errorMiddleware.js";

function validarId(id) {

    return Number.isSafeInteger(Number(id)) &&
        Number(id) > 0;

}

function validarPassword(password, obligatorio) {

    if (
        password === undefined ||
        password === null ||
        password === ""
    ) {

        return obligatorio
            ? "La contraseña es obligatoria"
            : null;

    }

    if (typeof password !== "string") {
        return "La contraseña debe ser un texto";
    }

    if (password.trim().length === 0) {
        return "La contraseña no puede estar vacía";
    }

    if ([...password].length < 8) {
        return "La contraseña debe tener al menos 8 caracteres";
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return "La contraseña no puede superar los 72 bytes";
    }

    return null;
}

function validarDatosUsuario(usuario, passwordObligatorio) {

    const errores = [];

    if (
        typeof usuario.nombre !== "string" ||
        !usuario.nombre.trim()
    ) {
        errores.push("El nombre es obligatorio");
    }

    if (
        typeof usuario.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuario.email.trim())
    ) {
        errores.push("El correo electrónico no es válido");
    }

    const errorPassword = validarPassword(
        usuario.password,
        passwordObligatorio
    );

    if (errorPassword) {
        errores.push(errorPassword);
    }

    if (
        !["string", "number"].includes(typeof usuario.rol_id) ||
        !validarId(usuario.rol_id)
    ) {
        errores.push("El rol no es válido");
    }

    if (
        usuario.foto_perfil != null &&
        typeof usuario.foto_perfil !== "string"
    ) {
        errores.push("La foto de perfil no es válida");
    }

    if (
        usuario.biografia != null &&
        typeof usuario.biografia !== "string"
    ) {
        errores.push("La biografía debe ser un texto");
    }

    return errores;
}

function prepararDatosUsuario(usuario) {

    return {
        nombre: usuario.nombre.trim(),
        email: usuario.email.trim(),
        password: usuario.password,
        foto_perfil: usuario.foto_perfil ?? null,
        biografia: usuario.biografia ?? null,
        rol_id: Number(usuario.rol_id)
    };

}

export async function listarUsuarios(req, res) {

    try {

        const usuarios = await obtenerUsuarios();

        res.json(usuarios);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener usuarios"
        });

    }
}

export async function registrarUsuario(req, res) {

    try {

        if (Number(req.body.rol_id) === 3) {

            return res.status(403).json({
                mensaje: "No se permite crear nuevos administradores"
            });

        }

        const errores = validarDatosUsuario(
            req.body,
            true
        );

        if (errores.length > 0) {

            return res.status(400).json({
                mensaje: "Datos inválidos",
                errores
            });

        }

        const nuevoUsuario = await crearUsuario(
            prepararDatosUsuario(req.body)
        );

        res.status(201).json(nuevoUsuario);

    } catch (error) {

        if (error.code === "23505") {

            return res.status(409).json({
                mensaje: "Ya existe un usuario con esos datos"
            });

        }

        if (error.code === "23503") {

            return res.status(400).json({
                mensaje: "El rol seleccionado no existe"
            });

        }

        console.error(error);

        res.status(500).json({
            mensaje: "Error al crear usuario"
        });

    }
}

export async function obtenerUsuario(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const usuario = await obtenerUsuarioPorId(
            req.params.id
        );

        if (!usuario) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        res.json(usuario);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al obtener usuario"
        });

    }
}

export async function modificarUsuario(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const usuarioExistente = await obtenerUsuarioPorId(
            req.params.id
        );

        if (!usuarioExistente) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        if (
            Number(usuarioExistente.rol_id) !== Number(req.body.rol_id)
        ) {

            return res.status(403).json({
                mensaje: "Los cambios de rol deben realizarse desde la gestión de usuarios"
            });

        }

        const errores = validarDatosUsuario(
            req.body,
            false
        );

        if (errores.length > 0) {

            return res.status(400).json({
                mensaje: "Datos inválidos",
                errores
            });

        }

        const usuarioActualizado =
            await actualizarUsuario(
                req.params.id,
                prepararDatosUsuario(req.body)
            );

        if (!usuarioActualizado) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        res.json(usuarioActualizado);

    } catch (error) {

        if (error.code === "23505") {

            return res.status(409).json({
                mensaje: "Ya existe un usuario con esos datos"
            });

        }

        if (error.code === "23503") {

            return res.status(400).json({
                mensaje: "El rol seleccionado no existe"
            });

        }

        console.error(error);

        res.status(500).json({
            mensaje: "Error al actualizar usuario"
        });

    }
}

export async function darDeBajaUsuario(req, res) {

    try {

        if (!validarId(req.params.id)) {

            return res.status(400).json({
                mensaje: "ID de usuario inválido"
            });

        }

        const usuarioEliminado =
            await eliminarUsuario(req.params.id);

        if (!usuarioEliminado) {

            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });

        }

        res.json({
            mensaje: "Usuario dado de baja correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al eliminar usuario"
        });

    }
}

export function mostrarRegistro(req, res) {

    if (req.usuario) {
        return res.redirect("/");
    }

    res.render("registro", {
        tituloPagina: "Crear cuenta",
        datos: {},
        errores: []
    });
}

export async function registrarUsuarioPublico(req, res) {

    if (req.usuario) {
        return res.redirect("/");
    }

    const usuario = {
        nombre: typeof req.body.nombre === "string"
            ? req.body.nombre.trim()
            : "",
        email: typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "",
        password: req.body.password,
        foto_perfil: null,
        biografia: null,
        rol_id: 1
    };

    const datos = {
        nombre: usuario.nombre,
        email: usuario.email
    };

    function mostrarErrores(errores, estado = 400) {

        return res.status(estado).render("registro", {
            tituloPagina: "Crear cuenta",
            datos,
            errores
        });

    }

    try {

        const errores = validarDatosUsuario(usuario, true);

        if ([...usuario.nombre].length > 100) {
            errores.push(
                "El nombre no puede superar los 100 caracteres"
            );
        }

        if (usuario.email.length > 254) {
            errores.push(
                "El correo electrónico es demasiado largo"
            );
        }

        if (usuario.password !== req.body.confirmarPassword) {
            errores.push("Las contraseñas no coinciden");
        }

        if (errores.length > 0) {
            return mostrarErrores(errores);
        }

        if (await existeEmail(usuario.email)) {

            return mostrarErrores([
                "El correo electrónico ya está registrado"
            ], 409);

        }

        await crearUsuario(
            prepararDatosUsuario(usuario)
        );

        return res.redirect(303, "/login?registro=exitoso");

    } catch (error) {

        if (error.code === "23505") {

            return mostrarErrores([
                "El correo electrónico ya está registrado"
            ], 409);

        }

        console.error(error);

        return mostrarErrores([
            "No se pudo crear la cuenta. Intentá nuevamente."
        ], 500);

    }
}

export async function mostrarGestionUsuarios(req, res) {

    try {

        const busqueda = typeof req.query.busqueda === "string"
            ? req.query.busqueda.trim()
            : "";

        if (busqueda.length > 254) {

            return responderError(
                req, res, 400,
                "El texto de búsqueda es demasiado largo"
            );

        }

        const usuarios = await obtenerUsuariosAdministracion(
            busqueda
        );

        res.render("gestionUsuarios", {
            tituloPagina: "Gestión de usuarios",
            usuarios,
            busqueda,
            rolActualizado: req.query.actualizado === "true"
        });

    } catch (error) {

        console.error(error);

        return responderError(req, res, 500);

    }
}

export async function cambiarRolUsuario(req, res) {

    try {

        const id = Number(req.params.id);
        const rolId = Number(req.body.rol_id);

        if (!validarId(id) || ![1, 2].includes(rolId)) {

            return responderError(
                req, res, 400,
                "El usuario o el rol seleccionado no es válido"
            );

        }

        if (id === Number(req.usuario.id)) {

            return responderError(
                req, res, 403,
                "No podés modificar tu propio rol"
            );

        }

        const usuario = await actualizarRolUsuario(id, rolId);

        if (!usuario) {

            return responderError(
                req, res, 409,
                "No se puede modificar el rol de este usuario"
            );

        }

        return res.redirect(
            303,
            "/usuarios/gestion?actualizado=true"
        );

    } catch (error) {

        console.error(error);

        return responderError(req, res, 500);

    }
}