// =====================================================
// RUTAS DE CIUDADES - Versión Simplificada
// Define todas las rutas para operaciones con ciudades
// =====================================================
import { Router } from "express";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import {
  getAllCiudades,
  getCiudadesConResidentes,
  getCiudadById,
  getCiudadesByPlaneta,
  createCiudad,
  updateCiudad,
  deleteCiudad
} from "./ciudad.controller.js";

const router = Router();

// =====================================================
// RUTAS PÚBLICAS (requieren autenticación básica)
// =====================================================

/**
 * GET /ciudades
 * Obtiene todas las ciudades del sistema
 * Requiere: Token de autenticación
 */
router.get("/", verifyToken, getAllCiudades);

/**
 * GET /ciudades/con-residentes
 * Obtiene ciudades con información de residentes
 * Requiere: Token de autenticación
 */
router.get("/con-residentes", verifyToken, getCiudadesConResidentes);

/**
 * GET /ciudades/:id
 * Obtiene una ciudad específica por ID
 * Requiere: Token de autenticación
 */
router.get("/:id", verifyToken, getCiudadById);

/**
 * GET /ciudades/planeta/:planetaId
 * Obtiene ciudades de un planeta específico
 * Requiere: Token de autenticación
 */
router.get("/planeta/:planetaId", verifyToken, getCiudadesByPlaneta);

// =====================================================
// RUTAS ADMINISTRATIVAS (requieren roles específicos)
// =====================================================

/**
 * POST /ciudades
 * Crea una nueva ciudad
 * Requiere: Token + rol administrador o general
 */
router.post("/", 
  verifyToken, 
  requireRole(['Administrador', 'General']), 
  createCiudad
);

/**
 * PUT /ciudades/:id
 * Actualiza una ciudad existente
 * Requiere: Token + rol administrador o general
 */
router.put("/:id", 
  verifyToken, 
  requireRole(['Administrador', 'General']), 
  updateCiudad
);

/**
 * DELETE /ciudades/:id
 * Elimina una ciudad (soft delete)
 * Requiere: Token + rol administrador
 */
router.delete("/:id", 
  verifyToken, 
  requireRole(['Administrador']), 
  deleteCiudad
);

export default router;
