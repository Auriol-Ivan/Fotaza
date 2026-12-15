import { Router } from "express";

import {
    listarEtiquetas,
    registrarEtiqueta,
    asociarEtiqueta
} from "../controllers/etiquetasController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarEtiquetas);

router.post("/", registrarEtiqueta);

router.post("/asociar", asociarEtiqueta);

export default router;