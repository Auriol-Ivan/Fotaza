import { Router } from "express";

import {
    listarImagenes,
    obtenerImagen
} from "../controllers/imagenesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarImagenes);

router.get("/:id", obtenerImagen);

export default router;