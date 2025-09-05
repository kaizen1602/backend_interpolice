// =====================================================
// CONTROLADOR DE PLANETAS - Versión Simplificada
// Maneja todas las operaciones relacionadas con planetas
// =====================================================
import {
  getPlanetasDB,
  getPlanetaByIdDB,
  getPlanetaByNombreDB,
  createPlanetaDB,
  updatePlanetaDB,
  deletePlanetaDB,
  getPlanetasConCiudadesDB
} from './planeta.model.js';
import { catchAsync, AppError } from "../../middleware/errorHandler.js";
import Logger from "../../utils/logger.js";
import { body, param, validationResult } from 'express-validator';

/**
 * Helper para manejar errores de validación
 */
const checkValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Datos de entrada inválidos',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      })),
      timestamp: new Date().toISOString()
    });
  }
  return false;
};

/**
 * Obtiene todos los planetas del sistema
 */
export const getAllPlanetas = catchAsync(async (req, res) => {
  Logger.info('Consultando todos los planetas', { 
    requestedBy: req.user?.email || 'Sistema' 
  });
  
  const planetas = await getPlanetasDB();
  
  Logger.info(`Se encontraron ${planetas.length} planetas`);
  
  res.status(200).json({
    status: "ok",
    data: planetas,
    total: planetas.length,
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene un planeta específico por ID
 */
export const getPlanetaById = catchAsync(async (req, res) => {
  await param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  
  Logger.info(`Consultando planeta con ID: ${id}`, {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  const planeta = await getPlanetaByIdDB(id);
  
  if (!planeta) {
    throw new AppError("Planeta no encontrado", 404);
  }
  
  res.status(200).json({
    status: "ok",
    data: planeta,
    timestamp: new Date().toISOString()
  });
});

/**
 * Crea un nuevo planeta
 */
export const createPlaneta = catchAsync(async (req, res) => {
  // Validaciones
  await body('nombre')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios')
    .run(req);
  
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const data = req.body;
  
  Logger.info('Creando nuevo planeta', { 
    nombre: data.nombre,
    createdBy: req.user?.email || 'Sistema'
  });
  
  // Verificar si ya existe un planeta con el mismo nombre
  const planetaExistente = await getPlanetaByNombreDB(data.nombre);
  if (planetaExistente) {
    throw new AppError("Ya existe un planeta con ese nombre", 400);
  }
  
  // Preparar datos del planeta
  const planetaData = {
    nombre: data.nombre,
    activo: 1
  };
  
  const result = await createPlanetaDB(planetaData);
  
  Logger.info(`Planeta creado exitosamente con ID: ${result.insertId}`, {
    insertId: result.insertId,
    createdBy: req.user?.email || 'Sistema'
  });
  
  res.status(201).json({
    status: "ok",
    message: "Planeta creado exitosamente",
    data: {
      id_planeta: result.insertId,
      ...planetaData
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Actualiza un planeta existente
 */
export const updatePlaneta = catchAsync(async (req, res) => {
  await param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  await body('nombre')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios')
    .run(req);
  
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  const data = req.body;
  
  Logger.info(`Actualizando planeta ID: ${id}`, {
    nombre: data.nombre,
    updatedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el planeta existe
  const planetaExistente = await getPlanetaByIdDB(id);
  if (!planetaExistente) {
    throw new AppError("Planeta no encontrado", 404);
  }
  
  // Verificar si el nuevo nombre ya existe en otro planeta
  const planetaConNombre = await getPlanetaByNombreDB(data.nombre);
  if (planetaConNombre && planetaConNombre.id_planeta != id) {
    throw new AppError("Ya existe otro planeta con ese nombre", 400);
  }
  
  const updateData = {
    nombre: data.nombre
  };
  
  const result = await updatePlanetaDB(id, updateData);
  
  if (result.affectedRows === 0) {
    throw new AppError("No se pudo actualizar el planeta", 500);
  }
  
  Logger.info(`Planeta actualizado exitosamente`, {
    planetaId: id,
    updatedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Planeta actualizado exitosamente",
    data: {
      id_planeta: parseInt(id),
      ...updateData,
      activo: 1
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Elimina un planeta (soft delete)
 */
export const deletePlaneta = catchAsync(async (req, res) => {
  await param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  
  Logger.warn(`Eliminando planeta ID: ${id}`, {
    deletedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el planeta existe
  const planeta = await getPlanetaByIdDB(id);
  if (!planeta) {
    throw new AppError("Planeta no encontrado", 404);
  }
  
  const result = await deletePlanetaDB(id);
  
  if (result.affectedRows === 0) {
    throw new AppError("No se pudo eliminar el planeta", 500);
  }
  
  Logger.warn(`Planeta eliminado exitosamente`, {
    planetaId: id,
    planetaNombre: planeta.nombre,
    deletedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Planeta eliminado exitosamente",
    data: {
      id_planeta: parseInt(id),
      nombre: planeta.nombre
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene planetas con información de ciudades
 */
export const getPlanetasConCiudades = catchAsync(async (req, res) => {
  Logger.info('Consultando planetas con información de ciudades', {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  const planetas = await getPlanetasConCiudadesDB();
  
  Logger.info(`Se encontraron ${planetas.length} planetas con información de ciudades`);
  
  res.status(200).json({
    status: "ok",
    data: planetas,
    total: planetas.length,
    timestamp: new Date().toISOString()
  });
});
