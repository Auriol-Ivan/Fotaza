import { Router } from "express";

import {
    seguir,
    listarSeguidores,
    listarSeguidos,
    dejarDeSeguirUsuario
} from "../controllers/seguidoresController.js";

const router = Router();

router.post("/", seguir);

router.get("/:id/seguidores", listarSeguidores);

router.get("/:id/siguiendo", listarSeguidos);

router.delete("/", dejarDeSeguirUsuario);

export default router;