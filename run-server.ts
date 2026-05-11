import { spawn } from 'child_process';

function startServer() {
  console.log('[Server Manager] Starting Progress Companion server...');
  
  const server = spawn('node', ['.next/standalone/server.js'], {
    env: { ...process.env, PORT: '3000' },
    stdio: 'inherit',
  });

  server.on('exit', (code) => {
    console.log(`[Server Manager] Server exited with code ${code}. Restarting in 3s...`);
    setTimeout(startServer, 3000);
  });

  server.on('error', (err) => {
    console.error(`[Server Manager] Server error: ${err}. Restarting in 3s...`);
    setTimeout(startServer, 3000);
  });
}

startServer();
