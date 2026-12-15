import { Router } from "express";

import {
    listarImagenes,
    registrarImagen,
    obtenerImagen,
    modificarImagen,
    darDeBajaImagen,
} from "../controllers/imagenesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarImagenes);

router.post("/", registrarImagen);

router.get("/:id", obtenerImagen);

router.put("/:id", modificarImagen);

router.delete("/:id", darDeBajaImagen);

export default router;