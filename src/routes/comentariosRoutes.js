import { Router } from "express";

import {
    listarComentarios,
    registrarComentario,
    obtenerComentario,
    modificarComentario,
    darDeBajaComentario,
} from "../controllers/comentariosController.js";

const router = Router();

router.get("/", listarComentarios);

router.post("/", registrarComentario);

router.get("/:id", obtenerComentario);

router.put("/:id", modificarComentario);

router.delete("/:id", darDeBajaComentario);

export default router;