import { obtenerUsuarioPorId } from "../models/usuariosModel.js";

export async function requiereAutenticacion(req, res, next) {
    if (!req.session?.usuarioId) {
        return res.status(401).json({
            mensaje: "Debés iniciar sesión"
        });
    }

    try {
        const usuario = await obtenerUsuarioPorId(
            req.session.usuarioId
        );

        if (!usuario) {
            return req.session.destroy(() => {
                res.status(401).json({
                    mensaje: "Tu sesión ya no es válida"
                });
            });
        }

        req.usuario = usuario;
        req.session.rolId = usuario.rol_id;

        next();
    } catch (error) {
        console.error("Error al verificar usuario:", error);

        return res.status(500).json({
            mensaje: "No se pudo verificar la sesión"
        });
    }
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