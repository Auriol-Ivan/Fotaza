import { Router } from "express";

import {
    seguir,
    listarSeguidores,
    listarSeguidos,
    dejarDeSeguirUsuario
} from "../controllers/seguidoresController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const router = Router();

router.use(requiereAutenticacion);

router.post("/", seguir);

router.get("/:id/seguidores", listarSeguidores);

router.get("/:id/siguiendo", listarSeguidos);

router.delete("/", dejarDeSeguirUsuario);

export default router;