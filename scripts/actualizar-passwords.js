// =====================================================
// SCRIPT PARA ACTUALIZAR CONTRASEÑAS DE USUARIOS EXISTENTES
// Actualiza las contraseñas con hash bcrypt
// =====================================================
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import 'dotenv/config';

/**
 * Configuración de conexión a la base de datos
 */
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'interpolice_db'
};

/**
 * Función para actualizar contraseña de un usuario específico
 */
async function actualizarPassword(email, nuevaPassword) {
  let connection;
  
  try {
    console.log(`🔐 Actualizando contraseña para: ${email}`);
    connection = await mysql.createConnection(dbConfig);
    
    // Verificar que el usuario existe
    const [user] = await connection.execute(
      'SELECT id_usuario, nombre, apellido FROM usuarios WHERE email = ?',
      [email]
    );
    
    if (user.length === 0) {
      throw new Error('Usuario no encontrado');
    }
    
    // Encriptar nueva contraseña
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(nuevaPassword, saltRounds);
    
    // Actualizar contraseña
    await connection.execute(
      'UPDATE usuarios SET password_hash = ? WHERE email = ?',
      [hashedPassword, email]
    );
    
    console.log(`✅ Contraseña actualizada para ${user[0].nombre} ${user[0].apellido}`);
    console.log(`   Email: ${email}`);
    console.log(`   Nueva contraseña: ${nuevaPassword}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Función para actualizar todas las contraseñas por defecto
 */
async function actualizarPasswordsDefecto() {
  const usuarios = [
    { email: 'juan.perez@example.com', password: 'admin123' },
    { email: 'kevin.ocampo@example.com', password: 'policia123' }
  ];
  
  for (const usuario of usuarios) {
    await actualizarPassword(usuario.email, usuario.password);
  }
}

// Ejecutar según argumentos de línea de comandos
const args = process.argv.slice(2);

if (args.length === 0) {
  // Sin argumentos: actualizar contraseñas por defecto
  actualizarPasswordsDefecto();
} else if (args.length === 2) {
  // Con argumentos: actualizar contraseña específica
  const [email, password] = args;
  actualizarPassword(email, password);
} else {
  console.log('📖 USO:');
  console.log('  Actualizar contraseñas por defecto: node actualizar-passwords.js');
  console.log('  Actualizar contraseña específica: node actualizar-passwords.js <email> <nueva_password>');
  console.log('');
  console.log('📋 EJEMPLOS:');
  console.log('  node actualizar-passwords.js');
  console.log('  node actualizar-passwords.js juan.perez@example.com nuevapass123');
}
