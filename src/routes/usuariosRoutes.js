import { Router } from "express";

import {
    listarUsuarios,
    registrarUsuario,
    obtenerUsuario,
    modificarUsuario,
    darDeBajaUsuario,
} from "../controllers/usuariosController.js";

const router = Router();

router.get("/", listarUsuarios);

router.post("/", registrarUsuario);

router.get("/:id", obtenerUsuario);

router.put("/:id", modificarUsuario);

router.delete("/:id", darDeBajaUsuario);

export default router;