// =====================================================
// CONTROLADOR DE FOTOS DE USUARIOS - Versión Simplificada
// Maneja subida, obtención y eliminación de fotos de perfil
// =====================================================
import { catchAsync, AppError } from "../../middleware/errorHandler.js";
import { getUsuarioByIdDB, updateUsuarioDB } from "./usuario.model.js";
import { uploadUsuarioFoto, handleMulterError } from "../../helpers/fileUpload.js";
import fs from 'fs';
import Logger from "../../utils/logger.js";
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Obtener directorio actual para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Sube una nueva foto de perfil para el usuario
 */
export const uploadFotoPerfil = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.info(`Subiendo foto de perfil para usuario ID: ${id}`, {
    uploadedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el usuario existe
  const usuario = await getUsuarioByIdDB(id);
  if (!usuario) {
    throw new AppError("Usuario no encontrado", 404);
  }
  
  // Verificar que se subió un archivo
  if (!req.file) {
    throw new AppError("No se proporcionó ningún archivo", 400);
  }
  
  // Eliminar foto anterior si existe
  if (usuario.foto_perfil) {
    const oldPhotoPath = path.join(__dirname, '../../uploads', usuario.foto_perfil);
    try {
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    } catch (error) {
      Logger.warn('Error eliminando foto anterior:', error.message);
    }
  }
  
  // Actualizar usuario con nueva foto
  const updateData = {
    foto_perfil: req.file.filename
  };
  
  await updateUsuarioDB(id, updateData);
  
  Logger.info(`Foto de perfil actualizada exitosamente`, {
    userId: id,
    filename: req.file.filename,
    uploadedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Foto de perfil subida exitosamente",
    data: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene la foto de perfil de un usuario
 */
export const getFotoPerfil = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.info(`Consultando foto de perfil para usuario ID: ${id}`, {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el usuario existe
  const usuario = await getUsuarioByIdDB(id);
  if (!usuario) {
    throw new AppError("Usuario no encontrado", 404);
  }
  
  if (!usuario.foto_perfil) {
    throw new AppError("El usuario no tiene foto de perfil", 404);
  }
  
  res.status(200).json({
    status: "ok",
    data: {
      filename: usuario.foto_perfil,
      url: `/uploads/${usuario.foto_perfil}`
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Elimina la foto de perfil de un usuario
 */
export const deleteFotoPerfil = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.warn(`Eliminando foto de perfil para usuario ID: ${id}`, {
    deletedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el usuario existe
  const usuario = await getUsuarioByIdDB(id);
  if (!usuario) {
    throw new AppError("Usuario no encontrado", 404);
  }
  
  if (!usuario.foto_perfil) {
    throw new AppError("El usuario no tiene foto de perfil", 404);
  }
  
  // Eliminar archivo del sistema
  const photoPath = path.join(__dirname, '../../uploads', usuario.foto_perfil);
  let deleted = false;
  try {
    if (fs.existsSync(photoPath)) {
      fs.unlinkSync(photoPath);
      deleted = true;
    }
  } catch (error) {
    Logger.warn('Error eliminando archivo:', error.message);
  }
  
  // Actualizar usuario removiendo referencia a la foto
  const updateData = {
    foto_perfil: null
  };
  
  await updateUsuarioDB(id, updateData);
  
  Logger.warn(`Foto de perfil eliminada`, {
    userId: id,
    filename: usuario.foto_perfil,
    fileDeleted: deleted,
    deletedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Foto de perfil eliminada exitosamente",
    data: {
      filename: usuario.foto_perfil,
      fileDeleted: deleted
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Middleware wrapper para manejar la subida con multer
 */
export const handleUploadFotoPerfil = (req, res, next) => {
  uploadUsuarioFoto(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, next);
    }
    next();
  });
};
