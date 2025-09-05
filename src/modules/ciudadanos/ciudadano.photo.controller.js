// =====================================================
// CONTROLADOR DE FOTOS DE CIUDADANOS - Versión Simplificada
// Maneja subida, obtención y eliminación de fotos de ciudadanos
// =====================================================
import { catchAsync, AppError } from "../../middleware/errorHandler.js";
import { getCiudadanoByIdDB, updateCiudadanoDB } from "./ciudadano.model.js";
import { uploadCiudadanoFoto, handleMulterError, deleteFile, getFileUrl } from "../../middleware/multer.js";
import Logger from "../../utils/logger.js";
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Obtener directorio actual para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Sube una nueva foto para el ciudadano
 */
export const uploadFotoCiudadano = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.info(`Subiendo foto para ciudadano ID: ${id}`, {
    uploadedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el ciudadano existe
  const ciudadano = await getCiudadanoByIdDB(id);
  if (!ciudadano) {
    throw new AppError("Ciudadano no encontrado", 404);
  }
  
  // Verificar que se subió un archivo
  if (!req.file) {
    throw new AppError("No se proporcionó ningún archivo", 400);
  }
  
  // Eliminar foto anterior si existe
  if (ciudadano.foto) {
    const oldPhotoPath = path.join(__dirname, '../../uploads/ciudadanos', ciudadano.foto);
    deleteFile(oldPhotoPath);
  }
  
  // Actualizar ciudadano con nueva foto
  const updateData = {
    foto: req.file.filename
  };
  
  await updateCiudadanoDB(id, updateData);
  
  Logger.info(`Foto de ciudadano actualizada exitosamente`, {
    ciudadanoId: id,
    filename: req.file.filename,
    uploadedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Foto de ciudadano subida exitosamente",
    data: {
      filename: req.file.filename,
      url: getFileUrl(req.file.filename, 'ciudadanos'),
      size: req.file.size
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Obtiene la foto de un ciudadano
 */
export const getFotoCiudadano = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.info(`Consultando foto para ciudadano ID: ${id}`, {
    requestedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el ciudadano existe
  const ciudadano = await getCiudadanoByIdDB(id);
  if (!ciudadano) {
    throw new AppError("Ciudadano no encontrado", 404);
  }
  
  if (!ciudadano.foto) {
    throw new AppError("El ciudadano no tiene foto", 404);
  }
  
  res.status(200).json({
    status: "ok",
    data: {
      filename: ciudadano.foto,
      url: getFileUrl(ciudadano.foto, 'ciudadanos')
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Elimina la foto de un ciudadano
 */
export const deleteFotoCiudadano = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  Logger.warn(`Eliminando foto para ciudadano ID: ${id}`, {
    deletedBy: req.user?.email || 'Sistema'
  });
  
  // Verificar que el ciudadano existe
  const ciudadano = await getCiudadanoByIdDB(id);
  if (!ciudadano) {
    throw new AppError("Ciudadano no encontrado", 404);
  }
  
  if (!ciudadano.foto) {
    throw new AppError("El ciudadano no tiene foto", 404);
  }
  
  // Eliminar archivo del sistema
  const photoPath = path.join(__dirname, '../../uploads/ciudadanos', ciudadano.foto);
  const deleted = deleteFile(photoPath);
  
  // Actualizar ciudadano removiendo referencia a la foto
  const updateData = {
    foto: null
  };
  
  await updateCiudadanoDB(id, updateData);
  
  Logger.warn(`Foto de ciudadano eliminada`, {
    ciudadanoId: id,
    filename: ciudadano.foto,
    fileDeleted: deleted,
    deletedBy: req.user?.email || 'Sistema'
  });
  
  res.status(200).json({
    status: "ok",
    message: "Foto de ciudadano eliminada exitosamente",
    data: {
      filename: ciudadano.foto,
      fileDeleted: deleted
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * Middleware wrapper para manejar la subida con multer
 */
export const handleUploadFotoCiudadano = (req, res, next) => {
  uploadCiudadanoFoto(req, res, (err) => {
    if (err) {
      return handleMulterError(err, req, res, next);
    }
    next();
  });
};
