// =====================================================
// CONTROLADOR DE CIUDADES - Versión Simplificada
// Maneja todas las operaciones relacionadas con ciudades
// =====================================================
import {
  getCiudadesDB,
  getCiudadByIdDB,
  getCiudadesByPlanetaDB,
  createCiudadDB,
  updateCiudadDB,
  deleteCiudadDB,
  getCiudadesConResidentesDB
} from './ciudad.model.js';
import { getPlanetaByIdDB } from '../planetas/planeta.model.js';
import { catchAsync, AppError } from "../../middleware/errorHandler.js";
import Logger from "../../utils/logger.js";
import { body, param, validationResult } from 'express-validator';

/**
 * Helper para manejar errores de validación
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {boolean} true si hay errores, false si no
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
 * Obtiene todas las ciudades del sistema
 */
export const getAllCiudades = catchAsync(async (req, res) => {
  Logger.info('Consultando todas las ciudades', { 
    requestedBy: req.user?.email || 'Sistema' 
  });
  
  const ciudades = await getCiudadesDB();
  
  Logger.info(`Se encontraron ${ciudades.length} ciudades`);
  
  res.status(200).json({ 
    status: "ok", 
    data: ciudades,
    total: ciudades.length,
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene ciudades con información de residentes
 */
export const getCiudadesConResidentes = catchAsync(async (req, res) => {
  Logger.info('Consultando ciudades con información de residentes', { 
    requestedBy: req.user?.email || 'Sistema' 
  });
  
  const ciudades = await getCiudadesConResidentesDB();
  
  Logger.info(`Se encontraron ${ciudades.length} ciudades con información de residentes`);
  
  res.status(200).json({ 
    status: "ok", 
    data: ciudades,
    total: ciudades.length,
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene una ciudad específica por ID
 */
export const getCiudadById = catchAsync(async (req, res) => {
  // Validar ID de la ciudad
  await param('id')
    .notEmpty()
    .withMessage('El ID es requerido')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  // Verificar errores de validación
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  
  Logger.info(`Consultando ciudad con ID: ${id}`, {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  const ciudad = await getCiudadByIdDB(id);
  
  if (!ciudad) {
    Logger.warn(`Ciudad con ID ${id} no encontrada`);
    throw new AppError("Ciudad no encontrada", 404);
  }
  
  Logger.info(`Ciudad encontrada: ${ciudad.nombre}`);
  
  res.status(200).json({ 
    status: "ok", 
    data: ciudad,
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene ciudades de un planeta específico
 */
export const getCiudadesByPlaneta = catchAsync(async (req, res) => {
  // Validar ID del planeta
  await param('planetaId')
    .notEmpty()
    .withMessage('El ID del planeta es requerido')
    .isInt({ min: 1 })
    .withMessage('El ID del planeta debe ser un número entero positivo')
    .run(req);
  
  // Verificar errores de validación
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { planetaId } = req.params;
  
  Logger.info(`Consultando ciudades del planeta ID: ${planetaId}`, {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el planeta existe
  const planeta = await getPlanetaByIdDB(planetaId);
  if (!planeta) {
    throw new AppError("Planeta no encontrado", 404);
  }
  
  const ciudades = await getCiudadesByPlanetaDB(planetaId);
  
  Logger.info(`Se encontraron ${ciudades.length} ciudades en el planeta ${planeta.nombre}`);
  
  res.status(200).json({ 
    status: "ok", 
    data: ciudades,
    total: ciudades.length,
    planeta: planeta.nombre,
    timestamp: new Date().toISOString()
  });
});

/**
 * Crea una nueva ciudad
 */
export const createCiudad = catchAsync(async (req, res) => {
  // Validaciones para crear ciudad
  await body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre de la ciudad es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios')
    .run(req);
  
  await body('id_planeta')
    .notEmpty()
    .withMessage('El ID del planeta es requerido')
    .isInt({ min: 1 })
    .withMessage('El ID del planeta debe ser un número entero positivo')
    .run(req);
  
  await body('codigo_postal')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El código postal no puede exceder 20 caracteres')
    .run(req);
  
  // Verificar errores de validación
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const data = req.body;
  
  Logger.info('Creando nueva ciudad', { 
    nombre: data.nombre,
    id_planeta: data.id_planeta,
    createdBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el planeta existe
  const planeta = await getPlanetaByIdDB(data.id_planeta);
  if (!planeta) {
    throw new AppError("El planeta especificado no existe", 400);
  }
  
  // Preparar datos de la ciudad
  const ciudadData = {
    nombre: data.nombre,
    id_planeta: data.id_planeta,
    codigo_postal: data.codigo_postal || null,
    activo: 1
  };
  
  const result = await createCiudadDB(ciudadData);
  
  Logger.info(`Ciudad creada exitosamente con ID: ${result.insertId}`, {
    insertId: result.insertId,
    planeta: planeta.nombre,
    createdBy: req.user?.email || 'Sistema'
  });
  
  res.status(201).json({ 
    status: "ok", 
    data: {
      id: result.insertId,
      message: "Ciudad creada exitosamente",
      planeta: planeta.nombre,
      ...ciudadData
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Actualiza una ciudad existente
 */
export const updateCiudad = catchAsync(async (req, res) => {
  // Validar ID primero
  await param('id')
    .notEmpty()
    .withMessage('El ID es requerido')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  // Validaciones opcionales para update
  await body('nombre')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios')
    .run(req);
  
  await body('id_planeta')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del planeta debe ser un número entero positivo')
    .run(req);
  
  await body('codigo_postal')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('El código postal no puede exceder 20 caracteres')
    .run(req);
  
  // Verificar errores de validación
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  const data = req.body;
  
  Logger.info(`Actualizando ciudad con ID: ${id}`, {
    updatedBy: req.user?.email || 'Sistema',
    fieldsToUpdate: Object.keys(data)
  });
  
  // Verificar que la ciudad existe
  const existingCiudad = await getCiudadByIdDB(id);
  if (!existingCiudad) {
    Logger.warn(`Intento de actualizar ciudad inexistente con ID: ${id}`);
    throw new AppError("Ciudad no encontrada", 404);
  }
  
  // Si se cambia el planeta, verificar que existe
  if (data.id_planeta) {
    const planeta = await getPlanetaByIdDB(data.id_planeta);
    if (!planeta) {
      throw new AppError("El planeta especificado no existe", 400);
    }
  }
  
  const result = await updateCiudadDB(id, data);
  
  Logger.info(`Ciudad actualizada exitosamente`, {
    id,
    affectedRows: result.affectedRows,
    updatedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({ 
    status: "ok", 
    data: {
      id,
      affectedRows: result.affectedRows,
      message: "Ciudad actualizada exitosamente"
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Elimina una ciudad (soft delete)
 */
export const deleteCiudad = catchAsync(async (req, res) => {
  // Validar ID
  await param('id')
    .notEmpty()
    .withMessage('El ID es requerido')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero positivo')
    .run(req);
  
  // Verificar errores de validación
  const hasErrors = checkValidationErrors(req, res);
  if (hasErrors) return;
  
  const { id } = req.params;
  
  Logger.warn(`Eliminando ciudad con ID: ${id}`, {
    deletedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que la ciudad existe
  const existingCiudad = await getCiudadByIdDB(id);
  if (!existingCiudad) {
    Logger.warn(`Intento de eliminar ciudad inexistente con ID: ${id}`);
    throw new AppError("Ciudad no encontrada", 404);
  }
  
  const result = await deleteCiudadDB(id);
  
  Logger.warn(`Ciudad eliminada`, {
    id,
    ciudad: existingCiudad.nombre,
    planeta: existingCiudad.planeta_nombre,
    affectedRows: result.affectedRows,
    deletedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({ 
    status: "ok", 
    data: {
      id,
      affectedRows: result.affectedRows,
      message: "Ciudad eliminada exitosamente"
    },
    timestamp: new Date().toISOString()
  });
});
