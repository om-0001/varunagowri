import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 1/3: Installing backend packages...');
execSync('npm install --prefix backend', { stdio: 'inherit' });

console.log('🚀 2/3: Installing frontend packages...');
execSync('npm install --prefix frontend', { stdio: 'inherit' });

console.log('🚀 3/3: Building frontend with Vite...');
execSync('npm run build --prefix frontend', { stdio: 'inherit' });

const frontendDist = path.resolve('frontend/dist');
const rootDist = path.resolve('dist');
const rootPublic = path.resolve('public');

// Copy into root dist and public
fs.mkdirSync(rootDist, { recursive: true });
fs.cpSync(frontendDist, rootDist, { recursive: true });

fs.mkdirSync(rootPublic, { recursive: true });
fs.cpSync(frontendDist, rootPublic, { recursive: true });

console.log('✅ Build successfully created in ./dist and ./public');
