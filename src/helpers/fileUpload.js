// =====================================================
// HELPER DE SUBIDA DE ARCHIVOS - Versión Simplificada
// Maneja la configuración de multer para imágenes
// =====================================================
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Obtener directorio actual para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Crear directorio uploads si no existe
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Configuración con diskStorage para mantener extensión
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, `foto-${uniqueSuffix}${extension}`);
  }
});

const multerConfig = {
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no válido'), false);
    }
  }
};

/**
 * Instancia de multer para usuarios
 */
export const uploadUsuarioFoto = multer(multerConfig).single('foto');

/**
 * Instancia de multer para ciudadanos
 */
export const uploadCiudadanoFoto = multer(multerConfig).single('foto');

/**
 * Función para manejar errores de multer
 */
export const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let message = 'Error en la subida del archivo';
    
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'El archivo es demasiado grande. Máximo 5MB permitido';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Demasiados archivos. Solo se permite un archivo por vez';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Campo de archivo inesperado';
        break;
      default:
        message = `Error de multer: ${err.message}`;
    }
    
    return res.status(400).json({
      status: 'error',
      message: message,
      code: err.code,
      timestamp: new Date().toISOString()
    });
  }
  
  if (err) {
    return res.status(400).json({
      status: 'error',
      message: err.message || 'Error en la subida del archivo',
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

/**
 * Función para eliminar un archivo del sistema
 */
export const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error eliminando archivo:', error);
    return false;
  }
};

/**
 * Función para generar URL de archivo
 */
export const getFileUrl = (filename, type = 'general') => {
  if (!filename) return null;
  return `/uploads/${type}/${filename}`;
};
