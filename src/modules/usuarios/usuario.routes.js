// =====================================================
// RUTAS DE USUARIOS - Versión Simplificada
// Define todas las rutas para operaciones con usuarios
// =====================================================
import { Router } from "express";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import { uploadUsuarioFoto, handleMulterError } from "../../helpers/fileUpload.js";
import { 
  validateCreateUsuario, 
  validateUpdateUsuario, 
  validateId 
} from "../../helpers/validation.js";
import {
  getAllUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario
} from "./usuario.controller.js";
import {
  uploadFotoPerfil,
  getFotoPerfil,
  deleteFotoPerfil
} from "./usuario.photo.controller.js";
import { getRolesDB } from "./usuario.model.js";
import { catchAsync } from "../../middleware/errorHandler.js";

const router = Router();

// Aplicar autenticación a todas las rutas
router.use(verifyToken);

// =====================================================
// RUTAS BÁSICAS DE USUARIOS
// =====================================================

/**
 * GET /usuarios
 * Obtiene todos los usuarios del sistema
 */
router.get("/", 
  requireRole(['Administrador', 'General']), 
  getAllUsuarios
);

/**
 * GET /usuarios/roles
 * Obtiene todos los roles disponibles
 */
router.get("/roles", 
  requireRole(['Administrador']), 
  catchAsync(async (req, res) => {
    const roles = await getRolesDB();
    res.status(200).json({
      status: "ok",
      data: roles,
      total: roles.length,
      timestamp: new Date().toISOString()
    });
  })
);

/**
 * GET /usuarios/:id
 * Obtiene un usuario específico por ID
 */
router.get("/:id", 
  requireRole(['Administrador', 'General', 'Policia', 'Secretaria']), 
  validateId,
  getUsuarioById
);

/**
 * POST /usuarios
 * Crea un nuevo usuario
 */
router.post("/", 
  requireRole(['Administrador']), 
  validateCreateUsuario,
  createUsuario
);

/**
 * PUT /usuarios/:id
 * Actualiza un usuario existente
 */
router.put("/:id", 
  requireRole(['Administrador', 'General']), 
  validateUpdateUsuario,
  updateUsuario
);

/**
 * DELETE /usuarios/:id
 * Elimina un usuario (soft delete)
 */
router.delete("/:id", 
  requireRole(['Administrador']), 
  validateId,
  deleteUsuario
);

// =====================================================
// RUTAS PARA MANEJO DE FOTOS DE PERFIL
// =====================================================

/**
 * POST /usuarios/:id/photo
 * Sube una foto de perfil para un usuario
 */
router.post("/:id/photo", 
  requireRole(['Administrador', 'General']),
  validateId,
  uploadUsuarioFoto,
  handleMulterError,
  uploadFotoPerfil
);

/**
 * GET /usuarios/:id/photo
 * Obtiene la foto de perfil de un usuario
 */
router.get("/:id/photo", 
  requireRole(['Administrador', 'General', 'Policia', 'Secretaria']),
  validateId,
  getFotoPerfil
);

/**
 * DELETE /usuarios/:id/photo
 * Elimina la foto de perfil del usuario
 */
router.delete("/:id/photo", 
  requireRole(['Administrador', 'General']),
  validateId,
  deleteFotoPerfil
);

export default router; 