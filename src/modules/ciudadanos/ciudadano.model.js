// =====================================================
// MODELO DE CIUDADANOS - Versión Simplificada
// Maneja operaciones CRUD para ciudadanos con relaciones a planetas y ciudades
// =====================================================
import dbconn from "../../config/dbconexion.js";

/**
 * Obtiene todos los ciudadanos con información completa de planetas y ciudades
 * @returns {Array} Array de ciudadanos con información relacionada
 */
export async function getCiudadanosDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      c.id_ciudadano,
      c.codigo_universal,
      c.qr_code,
      c.nombre,
      c.apellido,
      c.nickname,
      c.fecha_nacimiento,
      c.foto,
      c.estado,
      c.fecha_registro,
      po.nombre as planeta_origen,
      pr.nombre as planeta_residencia,
      ci.nombre as ciudad_residencia,
      u.nombre as registrado_por_nombre,
      u.apellido as registrado_por_apellido
    FROM ciudadanos c
    LEFT JOIN planetas po ON c.id_planeta_origen = po.id_planeta
    LEFT JOIN planetas pr ON c.id_planeta_residencia = pr.id_planeta
    LEFT JOIN ciudades ci ON c.id_ciudad_residencia = ci.id_ciudad
    LEFT JOIN usuarios u ON c.registrado_por = u.id_usuario
    ORDER BY c.nombre, c.apellido
  `);
  return rows;
}

/**
 * Obtiene un ciudadano específico por ID con información completa
 * @param {number} id - ID del ciudadano
 * @returns {Object|null} Datos del ciudadano o null si no existe
 */
export async function getCiudadanoByIdDB(id) {
  const [rows] = await dbconn.query(`
    SELECT 
      c.*,
      po.nombre as planeta_origen,
      pr.nombre as planeta_residencia,
      ci.nombre as ciudad_residencia,
      ci.codigo_postal as ciudad_codigo_postal,
      u.nombre as registrado_por_nombre,
      u.apellido as registrado_por_apellido
    FROM ciudadanos c
    LEFT JOIN planetas po ON c.id_planeta_origen = po.id_planeta
    LEFT JOIN planetas pr ON c.id_planeta_residencia = pr.id_planeta
    LEFT JOIN ciudades ci ON c.id_ciudad_residencia = ci.id_ciudad
    LEFT JOIN usuarios u ON c.registrado_por = u.id_usuario
    WHERE c.id_ciudadano = ?
  `, [id]);
  return rows[0];
}

/**
 * Crea un nuevo ciudadano en la base de datos
 * @param {Object} ciudadanoData - Datos del ciudadano a crear
 * @returns {Object} Resultado de la inserción
 */
export async function createCiudadanoDB(ciudadanoData) {
  const [result] = await dbconn.query("INSERT INTO ciudadanos SET ?", [ciudadanoData]);
  return result;
}

/**
 * Actualiza un ciudadano existente
 * @param {number} id - ID del ciudadano a actualizar
 * @param {Object} ciudadanoData - Nuevos datos del ciudadano
 * @returns {Object} Resultado de la actualización
 */
export async function updateCiudadanoDB(id, ciudadanoData) {
  const [result] = await dbconn.query("UPDATE ciudadanos SET ? WHERE id_ciudadano = ?", [ciudadanoData, id]);
  return result;
}

/**
 * Elimina un ciudadano de la base de datos
 * @param {number} id - ID del ciudadano a eliminar
 * @returns {Object} Resultado de la eliminación
 */
export async function deleteCiudadanoDB(id) {
  const [result] = await dbconn.query("DELETE FROM ciudadanos WHERE id_ciudadano = ?", [id]);
  return result;
} 