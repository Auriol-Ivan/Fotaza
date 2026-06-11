import { Router } from "express";

import {
    listarValoraciones,
    registrarValoracion,
    obtenerValoracion,
    modificarValoracion,
    borrarValoracion,
} from "../controllers/valoracionesController.js";

const router = Router();

router.get("/", listarValoraciones);

router.post("/", registrarValoracion);

router.get("/:id", obtenerValoracion);

router.put("/:id", modificarValoracion);

router.delete("/:id", borrarValoracion);

export default router;