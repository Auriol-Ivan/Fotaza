import { Router } from "express";

import {
    listarImagenes,
    obtenerImagen,
    cambiarEstadoComentarios
} from "../controllers/imagenesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarImagenes);

router.post("/:id/comentarios", cambiarEstadoComentarios);

router.get("/:id", obtenerImagen);

export default router;