import { Router } from "express";

import {
    listarEtiquetas
} from "../controllers/etiquetasController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarEtiquetas);

export default router;