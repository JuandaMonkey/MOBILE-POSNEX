// Comprueba que cada capa solo use las que MVVM le permite. Se ejecuta antes de generar el APK.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = join(import.meta.dirname, '..', 'src', 'app');
const files = readdirSync(root, { recursive: true }).filter(file => file.endsWith('.ts')).map(file => join(root, file));

const rules = [
  { name: 'La vista no usa repositorios, servicios, HTTP, rutas ni plugins del teléfono',
    applies: file => file.startsWith('features/') && !file.endsWith('.view-model.ts'),
    forbidden: [/\/(data|services|core)\//, /^@angular\/(common\/http|router)/, /^@capacitor/] },
  { name: 'El ViewModel no usa componentes, HTTP ni plugins del teléfono',
    applies: file => file.endsWith('.view-model.ts'),
    forbidden: [/^@ionic/, /^ionicons/, /^@angular\/common\/http/, /^@capacitor/, /\.(page|component)$/, /api\.config$/] },
  { name: 'El modelo no depende de ninguna otra capa',
    applies: file => file.startsWith('models/'),
    forbidden: [/^@/, /\/(data|services|features|core)\//] },
  { name: 'El repositorio no conoce pantallas ni servicios',
    applies: file => file.startsWith('data/'),
    forbidden: [/\/(features|services)\//, /^@ionic/, /^@angular\/router/, /^@capacitor/] },
  { name: 'Los servicios y el núcleo no conocen las pantallas',
    applies: file => file.startsWith('services/') || file.startsWith('core/'),
    forbidden: [/\/features\//] }
];

const problems = [];
for (const path of files) {
  const file = relative(root, path).split(sep).join('/');
  const source = readFileSync(path, 'utf8');
  const imports = [...source.matchAll(/(?:from|import\()\s*'([^']+)'/g)].map(match => match[1]);
  for (const rule of rules.filter(rule => rule.applies(file)))
    for (const name of imports.filter(name => rule.forbidden.some(pattern => pattern.test(name))))
      problems.push(`${file} importa '${name}'. ${rule.name}.`);
  if (/HttpClient\b/.test(source) && !file.startsWith('data/')) problems.push(`${file} usa HttpClient. Solo los repositorios llaman a la API.`);
  if (file.endsWith('.page.ts') && !files.includes(path.replace('.page.ts', '.view-model.ts'))) problems.push(`${file} no tiene ViewModel.`);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`MVVM correcto en ${files.length} archivos.`);
