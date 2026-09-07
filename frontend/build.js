import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Compiling Vite frontend...');
execSync('npx vite build', { stdio: 'inherit' });

const distDir = path.resolve('dist');
const publicDir = path.resolve('public');

if (fs.existsSync(distDir)) {
  fs.cpSync(distDir, publicDir, { recursive: true });
  console.log('✅ Synced built files to public folder');
}
