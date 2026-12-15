import { Router } from "express";

import {
    listarUsuarios,
    registrarUsuario,
    obtenerUsuario,
    modificarUsuario,
    darDeBajaUsuario
} from "../controllers/usuariosController.js";

import {
    requiereAutenticacion,
    requiereRol
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);
router.use(requiereRol(3));

router.get("/", listarUsuarios);
router.post("/", registrarUsuario);
router.get("/:id", obtenerUsuario);
router.put("/:id", modificarUsuario);
router.delete("/:id", darDeBajaUsuario);

export default router;