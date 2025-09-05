// Importamos las librerías principales
import express from "express";
import "dotenv/config";
import morgan from "morgan";
import cors from "cors";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Obtener directorio actual para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Importamos middlewares de seguridad y utilidades
import { securityMiddleware, limiter } from "./src/middleware/security.js";
import { globalErrorHandler } from "./src/middleware/errorHandler.js";
import { requestLogger } from "./src/utils/logger.js";
import Logger from "./src/utils/logger.js";

// Importamos las rutas de los módulos
import authRoutes from "./src/modules/auth/auth.routes.js";
import usuarioRoutes from "./src/modules/usuarios/usuario.routes.js";
import ciudadanoRoutes from "./src/modules/ciudadanos/ciudadano.routes.js";
import planetaRoutes from "./src/modules/planetas/planeta.routes.js";
import ciudadRoutes from "./src/modules/ciudades/ciudad.routes.js";


const app = express();

// Middlewares de seguridad
app.use(securityMiddleware);
app.use(limiter);

// Middlewares básicos
app.use(express.json({ limit: '10mb' })); // Para leer JSON en las peticiones
app.use(cors()); // Permitir peticiones de otros orígenes

// Servir archivos estáticos desde uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan("tiny")); // Para ver logs sencillos en consola
}
app.use(requestLogger);

// Usamos las rutas de los módulos
// AUTH: Solo autenticación (públicas)
app.use("/auth", authRoutes);

// USUARIOS: CRUD de usuarios (protegidas con autenticación)
app.use("/usuarios", usuarioRoutes);

// CIUDADANOS: Gestión de ciudadanos (protegidas con autenticación)
app.use("/ciudadanos", ciudadanoRoutes);

// PLANETAS: Gestión de planetas (protegidas con autenticación)
app.use("/planetas", planetaRoutes);

// CIUDADES: Gestión de ciudades (protegidas con autenticación)
app.use("/ciudades", ciudadRoutes);

// Ruta de health check (pública)
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "API funcionando correctamente",
    timestamp: new Date().toISOString(),
    version: "2.0.0",
    modules: {
      auth: "Autenticación",
      usuarios: "Gestión de usuarios",
      ciudadanos: "Gestión de ciudadanos",
      planetas: "Gestión de planetas",
      ciudades: "Gestión de ciudades"
    }
  });
});

// Middleware para rutas no encontradas
app.use("*", (req, res) => {
  res.status(404).json({
    status: "error",
    message: `Ruta ${req.originalUrl} no encontrada`,
    availableRoutes: [
      "/health - GET (pública)",
      "/auth/login - POST (pública)",
      "/auth/refresh - POST (pública)",
      "/auth/logout - POST (pública)",
      "/auth/verify - GET (protegida)",
      "/usuarios - GET,POST (protegida)",
      "/usuarios/:id - GET,PUT,DELETE (protegida)",
      "/usuarios/:id/photo - POST,GET,DELETE (protegida)",
      "/ciudadanos - GET,POST (protegida)",
      "/ciudadanos/:id - GET,PUT,DELETE (protegida)",
      "/ciudadanos/:id/photo - POST,GET,DELETE (protegida)",
      "/planetas - GET,POST (protegida)",
      "/planetas/:id - GET,PUT,DELETE (protegida)",
      "/planetas/con-ciudades - GET (protegida)",
      "/ciudades - GET,POST (protegida)",
      "/ciudades/:id - GET,PUT,DELETE (protegida)",
      "/ciudades/planeta/:planetaId - GET (protegida)",
      "/ciudades/con-residentes - GET (protegida)",
      "/uploads/* - GET (estático)"
    ]
  });
});

// Middleware global de manejo de errores (debe ir al final)
app.use(globalErrorHandler);

// Puerto desde .env o 3000 por defecto
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  Logger.info(`API funcionando en puerto: ${PORT}`);
  Logger.info(`Entorno: ${process.env.NODE_ENV || 'development'}`);
  Logger.info(`Autenticación: ACTIVADA en rutas protegidas`);
  Logger.info(`Módulo usuarios: REFACTORIZADO (solo CRUD)`);
  Logger.info(`Módulo auth: REFACTORIZADO (solo autenticación)`);
});