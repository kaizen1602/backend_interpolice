-- =====================================================
-- SCRIPT DE MIGRACIÓN PARA NUEVA ESTRUCTURA DE BD
-- Sistema INTERPOLICE - Versión Simplificada
-- =====================================================

-- Eliminar tablas existentes si existen (en orden correcto por dependencias)
DROP TABLE IF EXISTS ciudadanos;
DROP TABLE IF EXISTS ciudades;
DROP TABLE IF EXISTS planetas;
DROP TABLE IF EXISTS usuarios_roles;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;

-- ==========================
-- TABLA DE ROLES
-- ==========================
CREATE TABLE roles (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  nombre_rol VARCHAR(50) NOT NULL UNIQUE,
  descripcion TEXT DEFAULT NULL,
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar roles básicos del sistema
INSERT INTO roles (nombre_rol, descripcion) VALUES 
('administrador', 'Acceso completo al sistema'),
('general', 'Acceso general a funcionalidades básicas'),
('policia', 'Acceso a funciones policiales'),
('secretaria', 'Acceso a funciones administrativas');

-- ==========================
-- TABLA DE USUARIOS
-- ==========================
CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  codigo_empleado VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  foto_perfil VARCHAR(255),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  id_rol INT NOT NULL,
  FOREIGN KEY (id_rol) REFERENCES roles(id_rol) 
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Insertar usuario administrador por defecto
INSERT INTO usuarios (codigo_empleado, nombre, apellido, email, password_hash, id_rol) VALUES 
('ADMIN001', 'Kevin', 'Ocampo', 'kevin.ocampo@email.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1);

-- ==========================
-- TABLA DE PLANETAS
-- ==========================
CREATE TABLE planetas (
  id_planeta INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  codigo_iso VARCHAR(10) UNIQUE,
  zona_horaria VARCHAR(50),
  activo TINYINT(1) DEFAULT 1
);

-- Insertar planetas básicos
INSERT INTO planetas (nombre, codigo_iso, zona_horaria) VALUES 
('Tierra', 'TIE', 'UTC-5'),
('Marte', 'MAR', 'UTC-7'),
('Venus', 'VEN', 'UTC-3'),
('Júpiter', 'JUP', 'UTC-9'),
('Saturno', 'SAT', 'UTC-11');

-- ==========================
-- TABLA DE CIUDADES
-- ==========================
CREATE TABLE ciudades (
  id_ciudad INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  id_planeta INT NOT NULL,
  codigo_postal VARCHAR(20),
  activo TINYINT(1) DEFAULT 1,
  FOREIGN KEY (id_planeta) REFERENCES planetas(id_planeta) 
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- Insertar ciudades básicas para la Tierra
INSERT INTO ciudades (nombre, id_planeta, codigo_postal) VALUES 
('Bogotá', 1, '110111'),
('Medellín', 1, '050001'),
('Cali', 1, '760001'),
('Barranquilla', 1, '080001'),
('Cartagena', 1, '130001');

-- Insertar ciudades para otros planetas
INSERT INTO ciudades (nombre, id_planeta, codigo_postal) VALUES 
('Nueva Olympia', 2, 'MAR001'),
('Colonia Roja', 2, 'MAR002'),
('Puerto Venus', 3, 'VEN001'),
('Estación Europa', 4, 'JUP001'),
('Anillos Central', 5, 'SAT001');

-- ==========================
-- TABLA DE CIUDADANOS
-- ==========================
CREATE TABLE ciudadanos (
  id_ciudadano INT AUTO_INCREMENT PRIMARY KEY,
  codigo_universal VARCHAR(30) NOT NULL UNIQUE,
  qr_code VARCHAR(255) NOT NULL UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100),
  nickname VARCHAR(100),
  fecha_nacimiento DATE NOT NULL,
  id_planeta_origen INT NOT NULL,
  id_planeta_residencia INT NOT NULL,
  id_ciudad_residencia INT,
  foto VARCHAR(255),
  estado ENUM('muerto','vivo','congelado') NOT NULL DEFAULT 'vivo',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  registrado_por INT,
  FOREIGN KEY (id_planeta_origen) REFERENCES planetas(id_planeta),
  FOREIGN KEY (id_planeta_residencia) REFERENCES planetas(id_planeta),
  FOREIGN KEY (id_ciudad_residencia) REFERENCES ciudades(id_ciudad),
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id_usuario)
);

-- Insertar ciudadano de ejemplo
INSERT INTO ciudadanos (
  codigo_universal, 
  qr_code, 
  nombre, 
  apellido, 
  fecha_nacimiento, 
  id_planeta_origen, 
  id_planeta_residencia, 
  id_ciudad_residencia,
  registrado_por
) VALUES (
  'CIU-TIE-001', 
  'QR-CIU-TIE-001-2024', 
  'Juan', 
  'Pérez', 
  '1990-05-15', 
  1, 
  1, 
  1,
  1
);

-- ==========================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ==========================
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_codigo ON usuarios(codigo_empleado);
CREATE INDEX idx_ciudadanos_codigo ON ciudadanos(codigo_universal);
CREATE INDEX idx_ciudadanos_qr ON ciudadanos(qr_code);
CREATE INDEX idx_ciudadanos_nombre ON ciudadanos(nombre, apellido);
CREATE INDEX idx_ciudades_planeta ON ciudades(id_planeta);

-- ==========================
-- VERIFICACIÓN DE ESTRUCTURA
-- ==========================
SELECT 'Estructura de BD creada exitosamente' as mensaje;
SELECT COUNT(*) as total_roles FROM roles;
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT COUNT(*) as total_planetas FROM planetas;
SELECT COUNT(*) as total_ciudades FROM ciudades;
SELECT COUNT(*) as total_ciudadanos FROM ciudadanos;
