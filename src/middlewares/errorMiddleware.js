const errores = {
    400: {
        titulo: "Revisá el encuadre.",
        mensaje: "Los datos enviados no son válidos."
    },
    401: {
        titulo: "Revelado pendiente.",
        mensaje: "Necesitás iniciar sesión para acceder a este contenido."
    },
    403: {
        titulo: "Acceso restringido.",
        mensaje: "No tenés permisos para realizar esta operación."
    },
    404: {
        titulo: "Fuera de encuadre.",
        mensaje: "La página o el contenido solicitado no existe o ya no está disponible."
    },
    409: {
        titulo: "Una exposición en conflicto.",
        mensaje: "La operación no puede realizarse debido a un conflicto con los datos existentes."
    },
    429: {
        titulo: "Un momento entre disparos.",
        mensaje: "Realizaste demasiadas solicitudes. Intentá nuevamente más tarde."
    },
    500: {
        titulo: "Algo salió del enfoque.",
        mensaje: "Ocurrió un error inesperado. Intentá nuevamente más tarde."
    }
};

export function responderError(req, res, codigo, mensaje) {
    const error = errores[codigo] || errores[500];

    const mensajeFinal = codigo >= 500
        ? error.mensaje
        : mensaje || error.mensaje;

    // Mantener respuestas JSON cuando el cliente las solicita.
    if (req.accepts(["html", "json"]) === "json") {
        return res.status(codigo).json({
            error: mensajeFinal
        });
    }

    return res.status(codigo).render("error", {
        tituloPagina: `Error ${codigo}`,
        codigo,
        titulo: error.titulo,
        mensaje: mensajeFinal
    });
}

export function rutaNoEncontrada(req, res) {
    return responderError(req, res, 404);
}

export function manejarError(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    const estado = error.status || error.statusCode;

    const codigo = Number.isInteger(estado)
        && estado >= 400
        && estado <= 599
        ? estado
        : 500;

    if (codigo >= 500) {
        console.error(error);
    }

    return responderError(req, res, codigo);
}