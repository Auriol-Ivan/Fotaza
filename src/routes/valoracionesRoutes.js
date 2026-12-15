import { Router } from "express";

import {
    listarValoraciones,
    registrarValoracion,
    obtenerValoracion,
    modificarValoracion,
    borrarValoracion,
} from "../controllers/valoracionesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarValoraciones);

router.post("/", registrarValoracion);

router.get("/:id", obtenerValoracion);

router.put("/:id", modificarValoracion);

router.delete("/:id", borrarValoracion);

export default router;