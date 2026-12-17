import { Router } from "express";

import {
    listarUsuarios,
    registrarUsuario,
    obtenerUsuario,
    modificarUsuario,
    darDeBajaUsuario,
    mostrarGestionUsuarios,
    cambiarRolUsuario
} from "../controllers/usuariosController.js";

import {
    requiereAutenticacion,
    requiereRol
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);
router.use(requiereRol(3));

// Gestión administrativa de usuarios
router.get("/gestion", mostrarGestionUsuarios);
router.post("/:id/rol", cambiarRolUsuario);

// CRUD de usuarios
router.get("/", listarUsuarios);
router.post("/", registrarUsuario);
router.get("/:id", obtenerUsuario);
router.put("/:id", modificarUsuario);
router.delete("/:id", darDeBajaUsuario);

export default router;