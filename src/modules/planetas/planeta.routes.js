// =====================================================
// RUTAS DE PLANETAS - Versión Simplificada
// Define todas las rutas para operaciones con planetas
// =====================================================
import { Router } from "express";
import { verifyToken, requireRole } from "../../middleware/auth.js";
import {
  getAllPlanetas,
  getPlanetasConCiudades,
  getPlanetaById,
  createPlaneta,
  updatePlaneta,
  deletePlaneta
} from "./planeta.controller.js";

const router = Router();

// =====================================================
// RUTAS PÚBLICAS (requieren autenticación básica)
// =====================================================

/**
 * GET /planetas
 * Obtiene todos los planetas del sistema
 * Requiere: Token de autenticación
 */
router.get("/", verifyToken, getAllPlanetas);

/**
 * GET /planetas/con-ciudades
 * Obtiene planetas con información de ciudades
 * Requiere: Token de autenticación
 */
router.get("/con-ciudades", verifyToken, getPlanetasConCiudades);

/**
 * GET /planetas/:id
 * Obtiene un planeta específico por ID
 * Requiere: Token de autenticación
 */
router.get("/:id", verifyToken, getPlanetaById);

// =====================================================
// RUTAS ADMINISTRATIVAS (requieren roles específicos)
// =====================================================

/**
 * POST /planetas
 * Crea un nuevo planeta
 * Requiere: Token + rol administrador o general
 */
router.post("/", 
  verifyToken, 
  requireRole(['Administrador', 'General']), 
  createPlaneta
);

/**
 * PUT /planetas/:id
 * Actualiza un planeta existente
 * Requiere: Token + rol administrador o general
 */
router.put("/:id", 
  verifyToken, 
  requireRole(['Administrador', 'General']), 
  updatePlaneta
);

/**
 * DELETE /planetas/:id
 * Elimina un planeta (soft delete)
 * Requiere: Token + rol administrador
 */
router.delete("/:id", 
  verifyToken, 
  requireRole(['Administrador']), 
  deletePlaneta
);

export default router;
