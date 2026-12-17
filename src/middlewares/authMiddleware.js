import { obtenerUsuarioPorId } from "../models/usuariosModel.js";

import {
    contarNotificacionesNoLeidas
} from "../models/notificacionesModel.js";


export async function cargarSesion(req, res, next) {

    req.usuario = null;

    res.locals.sesionUsuarioId = null;
    res.locals.sesionUsuario = null;
    res.locals.sesionRolId = null;
    res.locals.sesionFotoPerfil = null;
    res.locals.notificacionesNoLeidas = 0;

    if (!req.session?.usuarioId) {

        return next();

    }

    try {

        const usuario = await obtenerUsuarioPorId(
            req.session.usuarioId
        );

        if (!usuario) {

            return req.session.destroy(error => {

                if (error) {

                    console.error(error);

                    return res.status(500).send(
                        "No se pudo eliminar la sesión inválida"
                    );

                }

                res.clearCookie("fotaza.sid");

                next();

            });

        }


        // Usuario autenticado
        req.usuario = usuario;


        // Actualizar datos de sesión
        req.session.nombre = usuario.nombre;
        req.session.rolId = usuario.rol_id;


        // Datos globales disponibles en todas las vistas
        res.locals.sesionUsuarioId = usuario.id;
        res.locals.sesionUsuario = usuario.nombre;
        res.locals.sesionRolId = usuario.rol_id;
        res.locals.sesionFotoPerfil = usuario.foto_perfil;


        // Notificaciones pendientes
        res.locals.notificacionesNoLeidas =
            await contarNotificacionesNoLeidas(usuario.id);


        next();

    } catch (error) {

        console.error("Error al cargar sesión:", error);

        return res.status(500).send(
            "No se pudo verificar la sesión"
        );

    }

}


export function requiereAutenticacion(req, res, next) {

    if (!req.usuario) {

        return res.status(401).json({
            mensaje: "Debés iniciar sesión"
        });

    }

    next();

}


export function requiereRol(...rolesPermitidos) {

    return (req, res, next) => {

        if (!req.usuario) {

            return res.status(401).json({
                mensaje: "Debés iniciar sesión"
            });

        }

        if (!rolesPermitidos.includes(req.usuario.rol_id)) {

            return res.status(403).json({
                mensaje: "No tenés permisos para realizar esta operación"
            });

        }

        next();

    };

}