import { Router } from "express";

import {
    mostrarNotificaciones,
    marcarComoLeida,
    marcarTodasLeidas
} from "../controllers/notificacionesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";


const router = Router();


router.get(
    "/notificaciones",
    requiereAutenticacion,
    mostrarNotificaciones
);

router.post(
    "/notificaciones/:id/leer",
    requiereAutenticacion,
    marcarComoLeida
);

router.post(
    "/notificaciones/leer-todas",
    requiereAutenticacion,
    marcarTodasLeidas
);


export default router;