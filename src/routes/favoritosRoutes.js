import { Router } from "express";

import {
    mostrarFavoritos,
    registrarFavorito,
    eliminarFavorito
} from "../controllers/favoritosController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";


const router = Router();


router.get(
    "/favoritos",
    requiereAutenticacion,
    mostrarFavoritos
);

router.post(
    "/favoritos",
    requiereAutenticacion,
    registrarFavorito
);

router.post(
    "/favoritos/eliminar",
    requiereAutenticacion,
    eliminarFavorito
);


export default router;