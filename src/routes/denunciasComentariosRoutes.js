import { Router } from "express";

import {
    listarMotivosDenuncia,
    registrarDenunciaComentario,
    mostrarDenunciasComentarios,
    aceptarDenuncia,
    desestimarDenuncia
} from "../controllers/denunciasComentariosController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.get("/", mostrarDenunciasComentarios);

router.get("/motivos", listarMotivosDenuncia);

router.post("/", registrarDenunciaComentario);

router.post("/:id/aceptar", aceptarDenuncia);

router.post("/:id/desestimar", desestimarDenuncia);

export default router;