import './capture-shoply.js';
import { copyFile } from 'node:fs/promises';
const pass = process.argv[2] || 'final';
await copyFile(`docs/shoply-${pass}-desktop.png`, 'docs/home-desktop.png');
await copyFile(`docs/shoply-${pass}-mobile.png`, 'docs/home-mobile.png');
