// =====================================================
// HELPER DE VALIDACIONES - Versión Simplificada
// Maneja todas las validaciones con express-validator
// =====================================================
import { body, param, validationResult } from 'express-validator';

/**
 * Middleware para manejar errores de validación
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    
    return res.status(400).json({
      status: 'fail',
      message: 'Errores de validación',
      errors: formattedErrors,
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// =====================================================
// VALIDACIONES PARA USUARIOS
// =====================================================

export const validateCreateUsuario = [
  body('codigo_empleado')
    .notEmpty()
    .withMessage('El código de empleado es obligatorio')
    .isLength({ min: 3, max: 20 })
    .withMessage('El código debe tener entre 3 y 20 caracteres'),
    
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
    
  body('apellido')
    .notEmpty()
    .withMessage('El apellido es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
    
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
    
  body('telefono')
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('El teléfono solo puede contener números, espacios y símbolos básicos'),
    
  body('id_rol')
    .isInt({ min: 1 })
    .withMessage('El ID del rol debe ser un número entero válido'),
    
  handleValidationErrors
];

export const validateUpdateUsuario = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
    
  body('codigo_empleado')
    .optional()
    .isLength({ min: 3, max: 20 })
    .withMessage('El código debe tener entre 3 y 20 caracteres'),
    
  body('nombre')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
    
  body('apellido')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
    
  body('email')
    .optional()
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
    
  body('telefono')
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('El teléfono solo puede contener números, espacios y símbolos básicos'),
    
  body('id_rol')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del rol debe ser un número entero válido'),
    
  handleValidationErrors
];

// =====================================================
// VALIDACIONES PARA CIUDADANOS
// =====================================================

export const validateCreateCiudadano = [
  body('codigo_universal')
    .notEmpty()
    .withMessage('El código universal es obligatorio')
    .isLength({ min: 5, max: 50 })
    .withMessage('El código universal debe tener entre 5 y 50 caracteres'),
    
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras y espacios'),
    
  body('apellido')
    .notEmpty()
    .withMessage('El apellido es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El apellido solo puede contener letras y espacios'),
    
  body('fecha_nacimiento')
    .isISO8601()
    .withMessage('La fecha de nacimiento debe ser una fecha válida (YYYY-MM-DD)')
    .toDate(),
    
  body('id_planeta_origen')
    .isInt({ min: 1 })
    .withMessage('El ID del planeta de origen debe ser un número entero válido'),
    
  body('email')
    .optional()
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
    
  body('telefono')
    .optional()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('El teléfono solo puede contener números, espacios y símbolos básicos'),
    
  body('id_ciudad_residencia')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID de la ciudad debe ser un número entero válido'),
    
  body('direccion_actual')
    .optional()
    .isLength({ max: 255 })
    .withMessage('La dirección no puede exceder 255 caracteres'),
    
  handleValidationErrors
];

// =====================================================
// VALIDACIONES PARA PLANETAS
// =====================================================

export const validateCreatePlaneta = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre del planeta es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]+$/)
    .withMessage('El nombre solo puede contener letras, espacios y guiones'),
    
  handleValidationErrors
];

export const validateUpdatePlaneta = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
    
  body('nombre')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]+$/)
    .withMessage('El nombre solo puede contener letras, espacios y guiones'),
    
  handleValidationErrors
];

// =====================================================
// VALIDACIONES PARA CIUDADES
// =====================================================

export const validateCreateCiudad = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre de la ciudad es obligatorio')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-]+$/)
    .withMessage('El nombre solo puede contener letras, espacios y guiones'),
    
  body('codigo_postal')
    .optional()
    .isLength({ max: 20 })
    .withMessage('El código postal no puede exceder 20 caracteres'),
    
  body('id_planeta')
    .isInt({ min: 1 })
    .withMessage('El ID del planeta debe ser un número entero válido'),
    
  handleValidationErrors
];

// =====================================================
// VALIDACIONES PARA AUTENTICACIÓN
// =====================================================

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
    
  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria'),
    
  handleValidationErrors
];

// =====================================================
// VALIDACIONES GENERALES
// =====================================================

export const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero válido'),
    
  handleValidationErrors
];
