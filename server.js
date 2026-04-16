const path = require('path');

// 1. Forzar el modo producción
process.env.NODE_ENV = 'production';

// 2. Capturar el puerto dinámico de SharkASP o usar 3000 por defecto
const port = process.env.PORT || 3000;
process.env.PORT = port;

console.log(`🛡️ Biosäni Launcher: Iniciando servidor en el puerto ${port}...`);

// 3. Requerir el servidor optimizado generado por Next.js (Standalone)
// Si SharkASP ejecuta npm run build, este archivo aparecerá en .next/standalone/server.js
try {
  require(path.join(__dirname, '.next', 'standalone', 'server.js'));
} catch (error) {
  console.error('❌ Error crítico: No se encontró el servidor compilado de Next.js.');
  console.error('Asegúrate de que npm run build haya terminado con éxito.');
  console.error(error);
  process.exit(1);
}
