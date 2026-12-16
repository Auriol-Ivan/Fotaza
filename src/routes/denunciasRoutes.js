import { Router } from "express";

import {
    registrarDenunciaImagen,
    mostrarPublicacionesDenunciadas,
    mostrarDetalleDenuncias,
    resolverPublicacionDenunciada
} from "../controllers/denunciasController.js";

import {
    requiereAutenticacion,
    requiereRol
} from "../middlewares/authMiddleware.js";

const router = Router();

router.post(
    "/denuncias",
    requiereAutenticacion,
    registrarDenunciaImagen
);

router.get(
    "/moderacion",
    requiereAutenticacion,
    requiereRol(2),
    mostrarPublicacionesDenunciadas
);

router.get(
    "/moderacion/:id",
    requiereAutenticacion,
    requiereRol(2),
    mostrarDetalleDenuncias
);

router.post(
    "/moderacion/:id/resolver",
    requiereAutenticacion,
    requiereRol(2),
    resolverPublicacionDenunciada
);

export default router;