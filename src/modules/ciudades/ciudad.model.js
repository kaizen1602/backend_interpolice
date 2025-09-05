// =====================================================
// MODELO DE CIUDADES - Versión Simplificada
// Maneja operaciones CRUD para ciudades del sistema
// =====================================================
import dbconn from "../../config/dbconexion.js";

/**
 * Obtiene todas las ciudades activas con información del planeta
 * @returns {Array} Array de ciudades con datos del planeta
 */
export async function getCiudadesDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      c.id_ciudad,
      c.nombre,
      c.codigo_postal,
      c.activo,
      c.id_planeta,
      p.nombre as planeta_nombre
    FROM ciudades c
    INNER JOIN planetas p ON c.id_planeta = p.id_planeta
    WHERE c.activo = 1 AND p.activo = 1
    ORDER BY p.nombre, c.nombre
  `);
  return rows;
}

/**
 * Obtiene una ciudad específica por ID
 * @param {number} id - ID de la ciudad
 * @returns {Object|null} Datos de la ciudad o null si no existe
 */
export async function getCiudadByIdDB(id) {
  const [rows] = await dbconn.query(`
    SELECT 
      c.id_ciudad,
      c.nombre,
      c.codigo_postal,
      c.activo,
      c.id_planeta,
      p.nombre as planeta_nombre
    FROM ciudades c
    INNER JOIN planetas p ON c.id_planeta = p.id_planeta
    WHERE c.id_ciudad = ? AND c.activo = 1 AND p.activo = 1
  `, [id]);
  return rows[0];
}

/**
 * Obtiene ciudades de un planeta específico
 * @param {number} planetaId - ID del planeta
 * @returns {Array} Array de ciudades del planeta
 */
export async function getCiudadesByPlanetaDB(planetaId) {
  const [rows] = await dbconn.query(`
    SELECT 
      c.id_ciudad,
      c.nombre,
      c.codigo_postal,
      c.activo,
      c.id_planeta
    FROM ciudades c
    WHERE c.id_planeta = ? AND c.activo = 1
    ORDER BY c.nombre
  `, [planetaId]);
  return rows;
}

/**
 * Crea una nueva ciudad
 * @param {Object} ciudadData - Datos de la ciudad a crear
 * @returns {Object} Resultado de la inserción
 */
export async function createCiudadDB(ciudadData) {
  const [result] = await dbconn.query("INSERT INTO ciudades SET ?", [ciudadData]);
  return result;
}

/**
 * Actualiza una ciudad existente
 * @param {number} id - ID de la ciudad a actualizar
 * @param {Object} ciudadData - Nuevos datos de la ciudad
 * @returns {Object} Resultado de la actualización
 */
export async function updateCiudadDB(id, ciudadData) {
  const [result] = await dbconn.query("UPDATE ciudades SET ? WHERE id_ciudad = ?", [ciudadData, id]);
  return result;
}

/**
 * Elimina una ciudad (soft delete - marca como inactiva)
 * @param {number} id - ID de la ciudad a eliminar
 * @returns {Object} Resultado de la eliminación
 */
export async function deleteCiudadDB(id) {
  // Soft delete - marcar como inactiva
  const [result] = await dbconn.query("UPDATE ciudades SET activo = 0 WHERE id_ciudad = ?", [id]);
  return result;
}

/**
 * Obtiene ciudades con conteo de ciudadanos residentes
 * @returns {Array} Array de ciudades con información de residentes
 */
export async function getCiudadesConResidentesDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      c.id_ciudad,
      c.nombre,
      c.codigo_postal,
      c.activo,
      p.nombre as planeta_nombre,
      COUNT(ci.id_ciudadano) as total_residentes
    FROM ciudades c
    INNER JOIN planetas p ON c.id_planeta = p.id_planeta
    LEFT JOIN ciudadanos ci ON c.id_ciudad = ci.id_ciudad_residencia
    WHERE c.activo = 1 AND p.activo = 1
    GROUP BY c.id_ciudad, c.nombre, c.codigo_postal, c.activo, p.nombre
    ORDER BY p.nombre, c.nombre
  `);
  return rows;
}
