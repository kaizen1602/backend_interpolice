// =====================================================
// RUTAS DE CIUDADANOS - Versión Simplificada
// Define todas las rutas para operaciones con ciudadanos
// =====================================================
import express from "express";
import { 
  getAllCiudadanos, 
  getCiudadanoById, 
  createCiudadano, 
  updateCiudadano, 
  deleteCiudadano 
} from "./ciudadano.controller.js";
import {
  handleUploadFotoCiudadano,
  uploadFotoCiudadano,
  getFotoCiudadano,
  deleteFotoCiudadano
} from "./ciudadano.photo.controller.js";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import { uploadCiudadanoFoto, handleMulterError } from "../../helpers/fileUpload.js";

const router = express.Router();

// Aplicar autenticación a todas las rutas de ciudadanos
router.use(verifyToken);

// =====================================================
// RUTAS BÁSICAS DE CIUDADANOS
// =====================================================

/**
 * GET /ciudadanos
 * Obtiene todos los ciudadanos del sistema
 */
router.get("/", 
  requireRole(['Administrador', 'General', 'Policia', 'Secretaria']),
  getAllCiudadanos
);

/**
 * GET /ciudadanos/:id
 * Obtiene un ciudadano específico por ID
 */
router.get("/:id", 
  requireRole(['Administrador', 'General', 'Policia', 'Secretaria']),
  getCiudadanoById
);

/**
 * POST /ciudadanos
 * Crea un nuevo ciudadano
 */
router.post("/", 
  requireRole(['Administrador', 'General']), 
  createCiudadano
);

/**
 * PUT /ciudadanos/:id
 * Actualiza un ciudadano existente
 */
router.put("/:id", 
  requireRole(['Administrador', 'General']),
  updateCiudadano
);

/**
 * DELETE /ciudadanos/:id
 * Elimina un ciudadano (soft delete)
 */
router.delete("/:id", 
  requireRole(['Administrador']),
  deleteCiudadano
);

// =====================================================
// RUTAS PARA MANEJO DE FOTOS DE CIUDADANOS
// =====================================================

/**
 * POST /ciudadanos/:id/photo
 * Sube una foto para el ciudadano
 */
router.post("/:id/photo", 
  requireRole(['Administrador', 'General']),
  handleUploadFotoCiudadano,
  uploadFotoCiudadano
);

/**
 * GET /ciudadanos/:id/photo
 * Obtiene la foto del ciudadano
 */
router.get("/:id/photo", 
  getFotoCiudadano
);

/**
 * DELETE /ciudadanos/:id/photo
 * Elimina la foto del ciudadano
 */
router.delete("/:id/photo", 
  requireRole(['Administrador', 'General']),
  deleteFotoCiudadano
);

export default router; 