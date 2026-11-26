import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('====================================================');
console.log('   Iniciando PapiMarket (Backend + SQLite + Frontend)');
console.log('====================================================');

const nodeBin = process.execPath;
const serverScript = path.join(__dirname, 'server', 'index.js');
const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');

// 1. Iniciar servidor backend con SQLite
const serverProcess = spawn(nodeBin, [serverScript], {
  stdio: 'inherit',
  cwd: __dirname
});

// 2. Iniciar servidor frontend Vite con apertura automatica
const clientProcess = spawn(nodeBin, [viteBin, '--open'], {
  stdio: 'inherit',
  cwd: __dirname
});

function cleanup() {
  console.log('\n[INFO] Cerrando PapiMarket...');
  try { serverProcess.kill(); } catch (e) {}
  try { clientProcess.kill(); } catch (e) {}
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
