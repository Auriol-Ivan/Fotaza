import { Router } from "express";

import {
    listarComentarios,
    registrarComentario,
    obtenerComentario,
    modificarComentario,
    darDeBajaComentario,
} from "../controllers/comentariosController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", listarComentarios);

router.post("/", registrarComentario);

router.post("/:id/editar", modificarComentario);

router.post("/:id/eliminar", darDeBajaComentario);

router.get("/:id", obtenerComentario);

router.put("/:id", modificarComentario);

router.delete("/:id", darDeBajaComentario);

export default router;