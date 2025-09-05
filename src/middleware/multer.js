// =====================================================
// CONFIGURACIÓN DE MULTER - Versión Simplificada
// Maneja la subida de imágenes para usuarios y ciudadanos
// =====================================================
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Obtener directorio actual para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Configuración de almacenamiento para multer
 * Crea directorios automáticamente si no existen
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determinar carpeta según el tipo de archivo
    let uploadPath = '';
    
    if (req.baseUrl.includes('/usuarios')) {
      uploadPath = path.join(__dirname, '../../uploads/usuarios');
    } else if (req.baseUrl.includes('/ciudadanos')) {
      uploadPath = path.join(__dirname, '../../uploads/ciudadanos');
    } else {
      uploadPath = path.join(__dirname, '../../uploads/general');
    }
    
    // Crear directorio si no existe
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  
  filename: (req, file, cb) => {
    // Generar nombre único para el archivo
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    
    // Determinar prefijo según el tipo
    let prefix = '';
    if (req.baseUrl.includes('/usuarios')) {
      prefix = 'usuario';
    } else if (req.baseUrl.includes('/ciudadanos')) {
      prefix = 'ciudadano';
    } else {
      prefix = 'imagen';
    }
    
    const filename = `${prefix}-${uniqueSuffix}${extension}`;
    cb(null, filename);
  }
});

/**
 * Filtro para validar tipos de archivo permitidos
 * Solo permite imágenes comunes
 */
const fileFilter = (req, file, cb) => {
  // Tipos MIME permitidos para imágenes
  const allowedMimes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];
  
  // Extensiones permitidas
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  if (allowedMimes.includes(file.mimetype) && allowedExtensions.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo se permiten: JPG, JPEG, PNG, GIF, WEBP'), false);
  }
};

/**
 * Configuración principal de multer
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Límite de 5MB por archivo
    files: 1 // Solo un archivo por vez
  }
});

/**
 * Middleware para subir foto de usuario
 * Campo esperado: 'foto_perfil'
 */
export const uploadUsuarioFoto = upload.single('foto_perfil');

/**
 * Middleware para subir foto de ciudadano  
 * Campo esperado: 'foto'
 */
export const uploadCiudadanoFoto = upload.single('foto');

/**
 * Middleware para manejar errores de multer
 */
export const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        status: 'error',
        message: 'El archivo es demasiado grande. Máximo 5MB permitido.',
        timestamp: new Date().toISOString()
      });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        status: 'error',
        message: 'Solo se permite un archivo por vez.',
        timestamp: new Date().toISOString()
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        status: 'error',
        message: 'Campo de archivo no esperado.',
        timestamp: new Date().toISOString()
      });
    }
  }
  
  if (error.message.includes('Tipo de archivo no permitido')) {
    return res.status(400).json({
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
  
  // Pasar otros errores al siguiente middleware
  next(error);
};

/**
 * Función helper para eliminar archivo del sistema
 * @param {string} filePath - Ruta del archivo a eliminar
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
 * Función helper para obtener la URL completa del archivo
 * @param {string} filename - Nombre del archivo
 * @param {string} type - Tipo (usuarios o ciudadanos)
 */
export const getFileUrl = (filename, type = 'general') => {
  if (!filename) return null;
  return `/uploads/${type}/${filename}`;
};
