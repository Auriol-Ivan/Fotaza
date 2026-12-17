import { Router } from "express";

import {
    mostrarColecciones,
    mostrarColeccion,
    registrarColeccion,
    modificarColeccion,
    borrarColeccion,
    guardarPublicacionEnColeccion,
    retirarPublicacionDeColeccion
} from "../controllers/coleccionesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";


const router = Router();


router.get(
    "/colecciones",
    requiereAutenticacion,
    mostrarColecciones
);

router.get(
    "/colecciones/:id",
    requiereAutenticacion,
    mostrarColeccion
);

router.post(
    "/colecciones",
    requiereAutenticacion,
    registrarColeccion
);

router.post(
    "/colecciones/:id/editar",
    requiereAutenticacion,
    modificarColeccion
);

router.post(
    "/colecciones/:id/eliminar",
    requiereAutenticacion,
    borrarColeccion
);

router.post(
    "/colecciones/guardar",
    requiereAutenticacion,
    guardarPublicacionEnColeccion
);

router.post(
    "/colecciones/:id/quitar",
    requiereAutenticacion,
    retirarPublicacionDeColeccion
);


export default router;