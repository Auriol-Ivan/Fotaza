import { Router } from "express";
import multer from "multer";

import {
    listarPublicaciones,
    obtenerPublicacion,
    registrarPublicacion,
    modificarPublicacion,
    darDeBajaPublicacion,
    buscarPublicaciones,
    mostrarFormularioPublicacion,
    mostrarFormularioEdicion
} from "../controllers/publicacionesController.js";

import {
    requiereAutenticacion
} from "../middlewares/authMiddleware.js";

const formatosPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10
    },

    fileFilter: (req, file, callback) => {

        if (!formatosPermitidos.includes(file.mimetype)) {
            return callback(
                new Error("Solo se permiten imágenes JPEG, PNG y WebP")
            );
        }

        callback(null, true);
    }
});

function cargarImagenes(req, res, next) {

    upload.array("imagenes", 10)(req, res, (error) => {

        if (error instanceof multer.MulterError) {

            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(400).json({
                    mensaje: "Cada imagen puede pesar como máximo 5 MB"
                });
            }

            if (
                error.code === "LIMIT_FILE_COUNT" ||
                error.code === "LIMIT_UNEXPECTED_FILE"
            ) {
                return res.status(400).json({
                    mensaje: "Se permiten hasta 10 imágenes en el campo imagenes"
                });
            }

            return res.status(400).json({
                mensaje: "Error al cargar las imágenes"
            });
        }

        if (error) {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        next();
    });
}

const router = Router();

router.use(requiereAutenticacion);

// Listar publicaciones
router.get("/", listarPublicaciones);

// Crear publicación
router.get("/nueva", mostrarFormularioPublicacion);

router.post(
    "/",
    cargarImagenes,
    registrarPublicacion
);

// Buscar publicaciones
router.get("/buscar/:etiqueta", buscarPublicaciones);

// Mostrar formulario de edición
router.get("/:id/editar", mostrarFormularioEdicion);

// Guardar edición desde el formulario
router.post(
    "/:id/editar",
    cargarImagenes,
    modificarPublicacion
);

// Eliminar desde el formulario
router.post("/:id/eliminar", darDeBajaPublicacion);

// Obtener publicación por ID
router.get("/:id", obtenerPublicacion);

// Modificar mediante API
router.put(
    "/:id",
    cargarImagenes,
    modificarPublicacion
);

// Eliminar mediante API
router.delete("/:id", darDeBajaPublicacion);

export default router;