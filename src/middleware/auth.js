import jwt from "jsonwebtoken";
import { AppError, catchAsync } from "./errorHandler.js";
import Logger from "../utils/logger.js";

// Generar token JWT
export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

// Verificar token JWT - Versión simplificada para token directo
export const verifyToken = catchAsync(async (req, res, next) => {
  // 1) Obtener token del header - SOLO token directo, sin Bearer
  let token;
  const authHeader = req.headers.authorization;

  // Priorizar Authorization header con token directo (sin Bearer)
  if (authHeader) {
    token = authHeader.trim();
  } else if (req.headers['token']) {
    token = req.headers['token'];
  } else if (req.headers['x-auth-token']) {
    token = req.headers['x-auth-token'];
  } else if (req.headers['x-access-token']) {
    token = req.headers['x-access-token'];
  }

  if (!token) {
    Logger.warn('Acceso denegado - Token no proporcionado', {
      ip: req.ip,
      url: req.originalUrl,
      method: req.method
    });
    throw new AppError('Token de acceso requerido. Envía el token directamente en el header Authorization (sin Bearer)', 401);
  }

  // 2) Verificar token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
  } catch (error) {
    Logger.warn('Token inválido o expirado', {
      ip: req.ip,
      error: error.message
    });
    
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Token expirado', 401);
    } else if (error.name === 'JsonWebTokenError') {
      throw new AppError('Token inválido', 401);
    } else {
      throw new AppError('Error de autenticación', 401);
    }
  }

  // 3) Agregar información del usuario al request (estructura simplificada)
  req.user = {
    id: decoded.id,
    email: decoded.email,
    rol: decoded.rol || '' // Rol único y directo
  };

  // Debug removido - funcionando correctamente

  Logger.info('Usuario autenticado correctamente', {
    userId: decoded.id,
    email: decoded.email,
    rol: decoded.rol,
    url: req.originalUrl
  });

  next();
});

// Middleware para verificar roles (versión simplificada)
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        Logger.warn('Verificación de rol sin usuario autenticado');
        return res.status(401).json({
          status: 'fail',
          message: 'Usuario no autenticado',
          timestamp: new Date().toISOString()
        });
      }

      // Verificar si el usuario tiene el rol permitido (estructura simplificada)
      const userRole = req.user.rol || '';
      const hasPermission = allowedRoles.includes(userRole);
      
      if (!hasPermission) {
        Logger.warn('Acceso denegado por rol insuficiente', {
          userId: req.user.id,
          userRole: userRole,
          requiredRoles: allowedRoles,
          url: req.originalUrl
        });
        return res.status(403).json({
          status: 'fail',
          message: 'No tienes permisos para acceder a este recurso',
          timestamp: new Date().toISOString()
        });
      }

      Logger.info('Acceso autorizado por rol', {
        userId: req.user.id,
        userRole: userRole,
        url: req.originalUrl
      });

      next();
    } catch (error) {
      Logger.error('Error en middleware de roles:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Error interno del servidor',
        timestamp: new Date().toISOString()
      });
    }
  };
};
