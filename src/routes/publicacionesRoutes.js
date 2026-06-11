import { Router } from "express";

import {
    listarPublicaciones,
    obtenerPublicacion,
    registrarPublicacion,
    modificarPublicacion,
    darDeBajaPublicacion,
} from "../controllers/publicacionesController.js";

const router = Router();

router.get("/", listarPublicaciones);

router.post("/", registrarPublicacion);

router.get("/:id", obtenerPublicacion);

router.put("/:id", modificarPublicacion);

router.delete("/:id", darDeBajaPublicacion);

export default router;