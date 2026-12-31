import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATIC_ENTRIES = ['manifest.json', 'assets', 'rules', 'background', 'content', 'storage'];

function copyExtensionStaticAssets() {
  return {
    name: 'copy-extension-static-assets',
    closeBundle() {
      const outDir = path.resolve(__dirname, 'dist');
      for (const entry of STATIC_ENTRIES) {
        if (entry === 'manifest.json') {
          const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
          manifest.action.default_popup = 'popup/popup.html';
          fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
          continue;
        }
        const src = path.join(__dirname, entry);
        const dest = path.join(outDir, entry);
        if (fs.existsSync(src)) {
          fs.cpSync(src, dest, { recursive: true, force: true });
        }
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), copyExtensionStaticAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'bundles',
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'popup/popup.html')
      }
    }
  }
});
