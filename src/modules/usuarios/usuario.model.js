// =====================================================
// MODELO DE USUARIOS - Versión Simplificada
// Maneja operaciones CRUD para usuarios con roles directos
// =====================================================
import dbconn from "../../config/dbconexion.js";

/**
 * Obtiene todos los usuarios activos con su información de rol
 * @returns {Array} Array de usuarios con información completa
 */
export async function getUsuariosDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      usuarios.id_usuario,
      usuarios.codigo_empleado,
      usuarios.nombre,
      usuarios.apellido,
      usuarios.email,
      usuarios.telefono,
      usuarios.foto_perfil,
      usuarios.activo,
      usuarios.fecha_creacion,
      roles.nombre_rol as rol,
      roles.descripcion as rol_descripcion
    FROM usuarios
    INNER JOIN roles ON usuarios.id_rol = roles.id_rol
    WHERE usuarios.activo = 1
    ORDER BY usuarios.nombre, usuarios.apellido
  `);
  return rows;
}

/**
 * Obtiene un usuario específico por ID con información de rol
 * @param {number} id - ID del usuario
 * @returns {Object|null} Datos del usuario o null si no existe
 */
export async function getUsuarioByIdDB(id) {
  const [rows] = await dbconn.query(`
    SELECT 
      usuarios.id_usuario,
      usuarios.codigo_empleado,
      usuarios.nombre,
      usuarios.apellido,
      usuarios.email,
      usuarios.telefono,
      usuarios.foto_perfil,
      usuarios.activo,
      usuarios.fecha_creacion,
      roles.nombre_rol as rol,
      roles.descripcion as rol_descripcion
    FROM usuarios
    INNER JOIN roles ON usuarios.id_rol = roles.id_rol
    WHERE usuarios.id_usuario = ? AND usuarios.activo = 1
  `, [id]);
  return rows[0];
}

/**
 * Obtiene un usuario específico por email con información de rol
 * @param {string} email - Email del usuario
 * @returns {Object|null} Datos del usuario o null si no existe
 */
export async function getUsuarioByEmailDB(email) {
  const [rows] = await dbconn.query(`
    SELECT 
      usuarios.id_usuario,
      usuarios.codigo_empleado,
      usuarios.nombre,
      usuarios.apellido,
      usuarios.email,
      usuarios.password_hash,
      usuarios.telefono,
      usuarios.foto_perfil,
      usuarios.activo,
      usuarios.fecha_creacion,
      roles.nombre_rol as rol,
      roles.descripcion as rol_descripcion
    FROM usuarios
    INNER JOIN roles ON usuarios.id_rol = roles.id_rol
    WHERE usuarios.email = ? AND usuarios.activo = 1
  `, [email]);
  return rows[0];
}

/**
 * Obtiene todos los usuarios con roles (alias para compatibilidad)
 * @returns {Array} Array de usuarios con roles
 */
export async function getUsuariosConRolesDB() {
  return await getUsuariosDB();
}

/**
 * Crea un nuevo usuario en la base de datos
 * @param {Object} usuarioData - Datos del usuario a crear
 * @returns {Object} Resultado de la inserción
 */
export async function createUsuarioDB(usuarioData) {
  const [result] = await dbconn.query("INSERT INTO usuarios SET ?", [usuarioData]);
  return result;
}

/**
 * Actualiza un usuario existente
 * @param {number} id - ID del usuario a actualizar
 * @param {Object} usuarioData - Nuevos datos del usuario
 * @returns {Object} Resultado de la actualización
 */
export async function updateUsuarioDB(id, usuarioData) {
  const [result] = await dbconn.query("UPDATE usuarios SET ? WHERE usuarios.id_usuario = ?", [usuarioData, id]);
  return result;
}

/**
 * Obtiene todos los roles disponibles en el sistema
 * @returns {Array} Array de roles
 */
export async function getRolesDB() {
  const [rows] = await dbconn.query(`
    SELECT roles.id_rol, roles.nombre_rol, roles.descripcion, roles.activo
    FROM roles 
    WHERE roles.activo = 1
    ORDER BY roles.nombre_rol
  `);
  return rows;
}

/**
 * Elimina un usuario (soft delete - marca como inactivo)
 * @param {number} id - ID del usuario a eliminar
 * @returns {Object} Resultado de la eliminación
 */
export async function deleteUsuarioDB(id) {
  // Soft delete - marcar como inactivo en lugar de eliminar
  const [result] = await dbconn.query("UPDATE usuarios SET usuarios.activo = 0 WHERE usuarios.id_usuario = ?", [id]);
  return result;
}

/**
 * Función legacy para compatibilidad - ya no se usa tabla usuarios_roles
 * @deprecated Usar directamente id_rol en tabla usuarios
 */
export async function assignRoleToUserDB(userId, roleId) {
  // Esta función ya no es necesaria con la nueva estructura
  // El rol se asigna directamente en la tabla usuarios
  console.warn('assignRoleToUserDB está deprecada. Usar id_rol directamente en usuarios.');
  return { insertId: 0, affectedRows: 0 };
} 