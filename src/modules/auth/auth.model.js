// =====================================================
// MODELO DE AUTENTICACIÓN - Versión Simplificada
// Maneja login y autenticación con estructura directa de roles
// =====================================================
import dbconn from "../../config/dbconexion.js";
import bcrypt from "bcryptjs";

/**
 * Autentica un usuario en el sistema
 * @param {Object} userData - Datos de login (email, password)
 * @returns {Object} Resultado de la autenticación
 */
export async function authUserDB(userData) {
  try {
    const { email, password } = userData;
    
    // Buscar usuario por email con su rol (estructura simplificada)
    const [consultaRegistro] = await dbconn.query(`
      SELECT 
        u.id_usuario,
        u.codigo_empleado,
        u.nombre,
        u.apellido,
        u.email,
        u.password_hash,
        u.activo,
        r.nombre_rol as rol,
        r.descripcion as rol_descripcion
      FROM usuarios u
      INNER JOIN roles r ON u.id_rol = r.id_rol
      WHERE u.email = ? AND u.activo = 1 AND r.activo = 1
    `, [email]);
    
    if (consultaRegistro.length > 0) {
      const usuario = consultaRegistro[0];
      
      // Comparar contraseña encriptada
      const passwordCoincide = bcrypt.compareSync(password, usuario.password_hash);
      
      if (passwordCoincide) {
        return {
          success: true,
          user: {
            id: usuario.id_usuario,
            codigo_empleado: usuario.codigo_empleado,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            email: usuario.email,
            rol: usuario.rol, // Rol único y directo
            rol_descripcion: usuario.rol_descripcion,
            ultimo_acceso: new Date()
          }
        };
      } else {
        throw new Error("La contraseña ingresada no es correcta");
      }
    } else {
      throw new Error("El usuario no existe o está inactivo");
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Maneja el refresh token (funcionalidad simplificada)
 * @param {string} refreshToken - Token de refresco
 * @returns {Object} Resultado de la validación
 */
export async function refreshTokenDB(refreshToken) {
  try {
    // En esta versión simplificada, no implementamos refresh tokens
    // Se puede extender en el futuro si es necesario
    return {
      valid: false,
      message: "Funcionalidad de refresh token no implementada en versión simplificada"
    };
  } catch (error) {
    throw error;
  }
}

/**
 * Maneja el logout del usuario (funcionalidad simplificada)
 * @param {string} refreshToken - Token de refresco a invalidar
 * @returns {boolean} Resultado del logout
 */
export async function logoutUserDB(refreshToken) {
  try {
    // En esta versión simplificada, el logout es solo del lado del cliente
    // No mantenemos tokens en base de datos
    return true;
  } catch (error) {
    throw error;
  }
} 