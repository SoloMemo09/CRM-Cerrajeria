import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SCREENS = [
  'acerca.html',
  'admin.html',
  'alba.html',
  'Alta-productos.html',
  'alta-seguridad.html',
  'automotriz.html',
  'carcasas.html',
  'carrito.html',
  'categorias.html',
  'chips.html',
  'confirmacion.html',
  'controles.html',
  'editar_prod.html',
  'forjas.html',
  'gestionar_usuarios.html',
  'historial_admin.html',
  'historial.html',
  'identificadores.html',
  'index.html',
  'InterfazEmp.html',
  'InterfazProv.html',
  'InterfazVent.html',
  'jma.html',
  'login.html',
  'proveedores.html',
  'registro.html',
  'stock.html',
  'validar_pago.html',
];

const CATEGORY_SCREENS = {
  'alba.html': 'alba',
  'alta-seguridad.html': 'alta seguridad',
  'automotriz.html': 'automotriz',
  'carcasas.html': 'carcasas',
  'chips.html': 'chips',
  'controles.html': 'controles',
  'forjas.html': 'forjas',
  'identificadores.html': 'identificadores',
  'jma.html': 'jma',
};

function readScreen(fileName) {
  return readFileSync(path.join(frontendDir, fileName), 'utf8');
}

function listJsFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = path.join(dir, entry);
    return statSync(fullPath).isDirectory() ? listJsFiles(fullPath) : [fullPath];
  });
}

describe('migrated screens', () => {
  it('contains all 28 screen files and no legacy duplicates', () => {
    const htmlFiles = readdirSync(frontendDir)
      .filter((entry) => entry.endsWith('.html'))
      .sort();
    expect(htmlFiles).toEqual([...SCREENS].sort());
  });

  it.each(SCREENS)('%s uses shared assets, semantic shells and no inline code/styles', (screen) => {
    const html = readScreen(screen);

    expect(html).toMatch(/<html lang="es">/);
    expect(html).toMatch(/<meta charset="UTF-8">/);
    expect(html).toMatch(/<meta name="viewport"/);
    expect(html).toContain('href="css/styles.css"');
    expect(html).toContain('src="js/app.js"');
    expect(html).toMatch(/<body[^>]*data-page="[^"]+"/);

    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
    expect(html).not.toMatch(/<[^>]+\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<[^>]+\sstyle=/i);
    expect(html).not.toContain('<style');
    expect(html).not.toContain('http://localhost:3000');
    expect(html).not.toContain('border="1"');
  });

  it('centralizes API configuration and avoids hardcoded backend URLs elsewhere', () => {
    const config = readFileSync(path.join(frontendDir, 'js/config.js'), 'utf8');
    expect(config).toContain('http://localhost:3000/api');

    const jsFiles = listJsFiles(path.join(frontendDir, 'js')).filter(
      (file) => file !== path.join(frontendDir, 'js/config.js'),
    );
    for (const file of jsFiles) {
      expect(readFileSync(file, 'utf8')).not.toContain('localhost:3000');
    }
  });

  it('configures category screens with their category names', () => {
    for (const [screen, category] of Object.entries(CATEGORY_SCREENS)) {
      const html = readScreen(screen);
      expect(html).toContain('data-page="categoria"');
      expect(html).toContain(`data-categoria="${category}"`);
      expect(html).toContain('id="productos"');
    }
  });

  it('uses canonical role names and keeps payment data simulated', () => {
    const users = readScreen('gestionar_usuarios.html');
    expect(users).toContain('value="Ventas"');
    expect(users).not.toContain('Área de ventas');

    const payment = readScreen('validar_pago.html');
    expect(payment).not.toMatch(/name="(tarjeta|cvv|fecha_vencimiento)"/);
    expect(payment).toContain('name="metodo_pago"');
    expect(payment).toContain('Pago simulado');
  });

  it('references existing local image assets with exact casing', () => {
    for (const screen of SCREENS) {
      const html = readScreen(screen);
      const matches = html.matchAll(/src="(img\/[^"]+)"/g);
      for (const match of matches) {
        const assetPath = path.join(frontendDir, decodeURIComponent(match[1]));
        expect(existsSync(assetPath), `${screen} references missing ${match[1]}`).toBe(true);
      }
    }
  });

  it('preserves the ALBA visual palette in the shared stylesheet', () => {
    const css = readFileSync(path.join(frontendDir, 'css/styles.css'), 'utf8');
    expect(css).toContain('--primary-color: #f97316');
    expect(css).toContain('--secondary-color: #1e293b');
    expect(css).toContain('--bg-color: #f8fafc');
    expect(css).toContain("font-family: 'Inter', system-ui, sans-serif");
  });
});
