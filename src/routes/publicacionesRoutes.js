import { Router } from "express";

import {
    listarPublicaciones,
    obtenerPublicacion,
    registrarPublicacion,
    modificarPublicacion,
    darDeBajaPublicacion,
    buscarPublicaciones,
    mostrarFormularioPublicacion,
} from "../controllers/publicacionesController.js";
import multer from "multer";

const upload = multer({
    dest: "uploads/"
});
const router = Router();

router.get("/", listarPublicaciones);

router.post( "/", upload.single("imagen"), registrarPublicacion);

router.get( "/buscar/:etiqueta", buscarPublicaciones);

router.get("/nueva", mostrarFormularioPublicacion);

router.get("/:id", obtenerPublicacion);

router.put("/:id", modificarPublicacion);

router.delete("/:id", darDeBajaPublicacion);

export default router;