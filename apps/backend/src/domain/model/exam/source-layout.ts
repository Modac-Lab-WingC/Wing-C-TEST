export interface SourceLayout {
  readonly directories: readonly string[];
  readonly rootFiles: readonly string[];
  readonly rootExtensions: readonly string[];
}

const DEFAULT_SOURCE_DIRECTORY = 'src/';

export const DEFAULT_SOURCE_LAYOUT: SourceLayout = {
  directories: [DEFAULT_SOURCE_DIRECTORY],
  rootFiles: [],
  rootExtensions: [],
};

const NON_SOURCE_DIRECTORIES = new Set([
  'build',
  'target',
  'out',
  'dist',
  'bin',
  'obj',
  'coverage',
  'node_modules',
  'gradle',
  'venv',
  'env',
  'vendor',
  '__pycache__',
  'htmlcov',
  'site-packages',
]);

const SOURCE_EXTENSIONS = new Set([
  '.py',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.mts',
  '.cts',
  '.tsx',
  '.jsx',
  '.vue',
  '.svelte',
  '.java',
  '.kt',
  '.scala',
  '.groovy',
  '.go',
  '.rs',
  '.rb',
  '.php',
  '.cs',
  '.c',
  '.h',
  '.cc',
  '.cpp',
  '.hpp',
  '.swift',
  '.dart',
  '.ex',
  '.exs',
  '.sql',
  '.html',
  '.css',
  '.scss',
]);

const MANIFEST_NAMES = new Set([
  'package.json',
  'package-lock.json',
  'npm-shrinkwrap.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'yarn.lock',
  'bun.lockb',
  'pyproject.toml',
  'poetry.lock',
  'uv.lock',
  'pipfile',
  'pipfile.lock',
  'setup.py',
  'setup.cfg',
  'tox.ini',
  'pytest.ini',
  'mypy.ini',
  'pom.xml',
  'mvnw',
  'mvnw.cmd',
  'gradlew',
  'gradlew.bat',
  'gradle.properties',
  'go.mod',
  'go.sum',
  'cargo.toml',
  'cargo.lock',
  'gemfile',
  'gemfile.lock',
  'composer.json',
  'composer.lock',
  'dockerfile',
  'makefile',
  'tsconfig.json',
]);

const MANIFEST_PATTERNS = [
  /^requirements.*\.(txt|in)$/,
  /^(build|settings)\.gradle(\.kts)?$/,
  /^dockerfile\./,
  /^\.env/,
  /^tsconfig\..*json$/,
  /\.config\.[cm]?[jt]s$/,
  /^\.?(eslint|prettier|babel|jest|vitest|vite|webpack|rollup)rc/,
];

const MAX_DESCRIBED_AREAS = 6;
const SAFE_DIRECTORY_NAME = /^\w[\w.@+-]*$/;

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot <= 0 ? '' : name.slice(dot).toLowerCase();
}

export function isBuildManifestPath(path: string): boolean {
  const name = baseName(path).toLowerCase();
  return MANIFEST_NAMES.has(name) || MANIFEST_PATTERNS.some((pattern) => pattern.test(name));
}

function isSourceFile(path: string): boolean {
  return SOURCE_EXTENSIONS.has(extensionOf(baseName(path))) && !isBuildManifestPath(path);
}

function isSourceDirectoryName(name: string): boolean {
  return SAFE_DIRECTORY_NAME.test(name) && !NON_SOURCE_DIRECTORIES.has(name.toLowerCase());
}

function sourceDirectories(paths: readonly string[]): string[] {
  const directories = paths
    .filter((path) => path.includes('/') && isSourceFile(path))
    .map((path) => path.slice(0, path.indexOf('/')))
    .filter(isSourceDirectoryName);
  return [...new Set(directories)].sort().map((name) => `${name}/`);
}

function sourceRootFiles(paths: readonly string[]): string[] {
  return paths.filter((path) => !path.includes('/') && isSourceFile(path)).sort();
}

export function sourceLayoutOf(starterPaths: readonly string[]): SourceLayout {
  if (starterPaths.some((path) => path.startsWith(DEFAULT_SOURCE_DIRECTORY))) {
    return DEFAULT_SOURCE_LAYOUT;
  }
  const directories = sourceDirectories(starterPaths);
  const rootFiles = sourceRootFiles(starterPaths);
  if (directories.length === 0 && rootFiles.length === 0) {
    return DEFAULT_SOURCE_LAYOUT;
  }
  const rootExtensions = directories.length === 0 ? [...new Set(rootFiles.map(extensionOf))] : [];
  return { directories, rootFiles, rootExtensions };
}

export function editableRootsOf(layout: SourceLayout): string[] {
  return [...layout.directories, ...layout.rootFiles];
}

function isRootSourceFile(layout: SourceLayout, path: string): boolean {
  return (
    !path.includes('/') &&
    (layout.rootFiles.includes(path) || layout.rootExtensions.includes(extensionOf(path))) &&
    !isBuildManifestPath(path)
  );
}

export function isInSourceLayout(layout: SourceLayout, path: string): boolean {
  return layout.directories.some((directory) => path.startsWith(directory)) || isRootSourceFile(layout, path);
}

export function describeEditableArea(layout: SourceLayout): string {
  const extensions = layout.rootExtensions.map((extension) => `최상위 *${extension}`);
  return [...layout.directories.map((directory) => `${directory} 아래`), ...extensions, ...layout.rootFiles]
    .filter((item, index, all) => all.indexOf(item) === index)
    .slice(0, MAX_DESCRIBED_AREAS)
    .join(', ');
}
