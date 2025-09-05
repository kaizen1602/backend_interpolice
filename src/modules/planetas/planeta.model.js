// =====================================================
// MODELO DE PLANETAS - Versión Simplificada
// Maneja operaciones CRUD para planetas del sistema
// =====================================================
import dbconn from "../../config/dbconexion.js";

/**
 * Obtiene todos los planetas activos
 * @returns {Array} Array de planetas
 */
export async function getPlanetasDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      planetas.id_planeta,
      planetas.nombre,
      planetas.activo
    FROM planetas
    WHERE planetas.activo = 1
    ORDER BY planetas.nombre
  `);
  return rows;
}

/**
 * Obtiene un planeta específico por ID
 * @param {number} id - ID del planeta
 * @returns {Object|null} Datos del planeta o null si no existe
 */
export async function getPlanetaByIdDB(id) {
  const [rows] = await dbconn.query(`
    SELECT 
      planetas.id_planeta,
      planetas.nombre,
      planetas.activo
    FROM planetas
    WHERE planetas.id_planeta = ? AND planetas.activo = 1
  `, [id]);
  return rows[0];
}

/**
 * Obtiene un planeta por su código ISO
 * @param {string} codigoIso - Código ISO del planeta
 * @returns {Object|null} Datos del planeta o null si no existe
 */
export async function getPlanetaByNombreDB(nombre) {
  const [rows] = await dbconn.query(`
    SELECT 
      planetas.id_planeta,
      planetas.nombre,
      planetas.activo
    FROM planetas
    WHERE planetas.nombre = ? AND planetas.activo = 1
  `, [nombre]);
  return rows[0];
}

/**
 * Crea un nuevo planeta
 * @param {Object} planetaData - Datos del planeta a crear
 * @returns {Object} Resultado de la inserción
 */
export async function createPlanetaDB(planetaData) {
  const [result] = await dbconn.query("INSERT INTO planetas SET ?", [planetaData]);
  return result;
}

/**
 * Actualiza un planeta existente
 * @param {number} id - ID del planeta a actualizar
 * @param {Object} planetaData - Nuevos datos del planeta
 * @returns {Object} Resultado de la actualización
 */
export async function updatePlanetaDB(id, planetaData) {
  const [result] = await dbconn.query("UPDATE planetas SET ? WHERE planetas.id_planeta = ?", [planetaData, id]);
  return result;
}

/**
 * Elimina un planeta (soft delete - marca como inactivo)
 * @param {number} id - ID del planeta a eliminar
 * @returns {Object} Resultado de la eliminación
 */
export async function deletePlanetaDB(id) {
  // Soft delete - marcar como inactivo en lugar de eliminar
  const [result] = await dbconn.query("UPDATE planetas SET planetas.activo = 0 WHERE planetas.id_planeta = ?", [id]);
  return result;
}

/**
 * Obtiene planetas con el conteo de ciudades
 * @returns {Array} Array de planetas con información de ciudades
 */
export async function getPlanetasConCiudadesDB() {
  const [rows] = await dbconn.query(`
    SELECT 
      planetas.id_planeta,
      planetas.nombre,
      planetas.activo,
      COUNT(ciudades.id_ciudad) as total_ciudades
    FROM planetas
    LEFT JOIN ciudades ON planetas.id_planeta = ciudades.id_planeta AND ciudades.activo = 1
    WHERE planetas.activo = 1
    GROUP BY planetas.id_planeta, planetas.nombre, planetas.activo
    ORDER BY planetas.nombre
  `);
  return rows;
}
