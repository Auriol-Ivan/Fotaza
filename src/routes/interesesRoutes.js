import { Router } from "express";

import {
    registrarInteres,
    mostrarConversaciones,
    mostrarConversacion,
    enviarMensaje
} from "../controllers/interesesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/intereses", requiereAutenticacion, registrarInteres);

router.get("/conversaciones", requiereAutenticacion, mostrarConversaciones);

router.get("/conversaciones/:id", requiereAutenticacion, mostrarConversacion);

router.post("/conversaciones/:id/mensajes", requiereAutenticacion, enviarMensaje);

export default router;