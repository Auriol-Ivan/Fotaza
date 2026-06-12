import { Router } from "express";

import {
    listarEtiquetas,
    registrarEtiqueta,
    asociarEtiqueta
} from "../controllers/etiquetasController.js";

const router = Router();

router.get("/", listarEtiquetas);

router.post("/", registrarEtiqueta);

router.post("/asociar", asociarEtiqueta);

export default router;