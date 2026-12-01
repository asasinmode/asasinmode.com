import fs from 'node:fs/promises';
import nodePath from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

export interface FluidVariablesOptions {
	/** Minimum viewport width in px (default: 320) */
	minViewport?: number;
	/** Maximum viewport width in px (default: 1280) */
	maxViewport?: number;
	/** 1rem in px for the root font-size (default: 16) */
	remInPx?: number;
	/** CSS variable prefix (default: '--fluid') */
	variablePrefix?: string;
}

interface ResolvedOptions extends Required<FluidVariablesOptions> {
	variableRegexp: RegExp;
}

interface FluidVariable {
	sizeFrom: number;
	sizeTo: number;
	fromViewport?: number;
	toViewport?: number;
}

type FileVariables = Map<string, FluidVariable>;

const DEFAULT_REM_IN_PX = 16;

function formatNumber(n: number): number {
	return Number.parseFloat(n.toFixed(4));
}

function generateClamp(sizeFrom: number, sizeTo: number, minScreen: number, maxScreen: number, remInPx: number): string {
	const slope = (sizeTo - sizeFrom) / (maxScreen - minScreen);
	const intercept = -minScreen * slope + sizeFrom;

	const minSize = Math.min(sizeFrom, sizeTo);
	const maxSize = Math.max(sizeFrom, sizeTo);

	return [`clamp(`, `${formatNumber(minSize / DEFAULT_REM_IN_PX)}rem, `, `${formatNumber(intercept / remInPx)}rem + ${formatNumber(slope * 100)}vw, `, `${formatNumber(maxSize / DEFAULT_REM_IN_PX)}rem)`].join('');
}

function normalizePath(p: string): string {
	return nodePath.normalize(p);
}

async function findSourceFiles(rootDir: string): Promise<string[]> {
	const files = await Array.fromAsync(
		fs.glob('**/*.{css,astro,html}', {
			cwd: rootDir,
			exclude: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/.astro/**'],
		}),
	);

	return files.map((file) => normalizePath(nodePath.resolve(rootDir, file)));
}

async function extractFluidVariables(filePath: string, opts: ResolvedOptions): Promise<FileVariables> {
	const variables: FileVariables = new Map();

	let content: string;

	try {
		content = await fs.readFile(filePath, 'utf-8');
	} catch {
		return variables;
	}

	opts.variableRegexp.lastIndex = 0;

	for (const match of content.matchAll(opts.variableRegexp)) {
		const fromViewport = match[1] ? Number(match[1]) : undefined;
		const sizeFrom = Number(match[2]);
		const sizeTo = Number(match[3]);
		const toViewport = match[4] ? Number(match[4]) : undefined;

		if (Number.isNaN(sizeFrom) || Number.isNaN(sizeTo)) {
			continue;
		}

		const prefix = fromViewport ? `f${fromViewport}-` : '';
		const suffix = toViewport ? `-t${toViewport}` : '';
		const key = `${prefix}${sizeFrom}-${sizeTo}${suffix}`;

		if (!variables.has(key)) {
			variables.set(key, { sizeFrom, sizeTo, fromViewport, toViewport });
		}
	}

	return variables;
}

function generateCss(variablesByFile: Map<string, FileVariables>, opts: ResolvedOptions): string {
	const merged: FileVariables = new Map();

	for (const fileVars of variablesByFile.values()) {
		for (const [key, variable] of fileVars) {
			if (!merged.has(key)) {
				merged.set(key, variable);
			}
		}
	}

	if (merged.size === 0) {
		return '';
	}

	let css = ':root {\n';

	for (const [key, { sizeFrom, sizeTo, fromViewport, toViewport }] of merged) {
		const clamp = generateClamp(sizeFrom, sizeTo, fromViewport ?? opts.minViewport, toViewport ?? opts.maxViewport, opts.remInPx);
		css += `    ${opts.variablePrefix}-${key}: ${clamp};\n`;
	}

	css += '}';

	return css;
}

export default function fluidVariables(userOptions: FluidVariablesOptions = {}): AstroIntegration {
	const variablePrefix = userOptions.variablePrefix ?? '--fluid';
	const escapedPrefix = variablePrefix.replace(/-/g, '\\-');
	const opts: ResolvedOptions = {
		minViewport: userOptions.minViewport ?? 320,
		maxViewport: userOptions.maxViewport ?? 1280,
		remInPx: userOptions.remInPx ?? 16,
		variablePrefix,
		variableRegexp: new RegExp(`${escapedPrefix}-(?:f(\\d+)-)?(\\d+)-(\\d+)(?:-t(\\d+))?`, 'g'),
	};

	let cssFilePath = '';
	const variablesByFile: Map<string, FileVariables> = new Map();

	async function processFile(file: string): Promise<void> {
		variablesByFile.set(file, await extractFluidVariables(file, opts));
	}

	async function rebuildAndWrite(): Promise<void> {
		const css = generateCss(variablesByFile, opts);
		await fs.writeFile(cssFilePath, css, 'utf-8');
	}

	return {
		name: 'fluid-variables',
		hooks: {
			'astro:config:setup': async ({ config, injectScript, createCodegenDir }) => {
				const codegenDir = createCodegenDir();
				cssFilePath = normalizePath(fileURLToPath(new URL('fluid-variables.css', codegenDir)));

				const srcDir = fileURLToPath(config.srcDir);
				const files = await findSourceFiles(srcDir);
				await Promise.all(files.map(processFile));
				await rebuildAndWrite();

				injectScript('page-ssr', `import ${JSON.stringify(cssFilePath)};`);
			},

			'astro:server:setup': ({ server }) => {
				const WATCHED_EXTS = new Set(['.css', '.astro', '.html']);

				async function handleChange(file: string): Promise<void> {
					if (!WATCHED_EXTS.has(nodePath.extname(file))) {
						return;
					}

					const normalized = normalizePath(file);

					if (normalized === cssFilePath) {
						return;
					}

					await processFile(normalized);
					await rebuildAndWrite();
					const mods = server.moduleGraph.getModulesByFile(cssFilePath);

					if (mods) {
						for (const m of mods) {
							server.moduleGraph.invalidateModule(m);
						}
					}
				}

				function handleUnlink(file: string): void {
					if (!WATCHED_EXTS.has(nodePath.extname(file))) {
						return;
					}

					const normalized = normalizePath(file);

					if (normalized === cssFilePath) {
						return;
					}

					variablesByFile.delete(normalized);
					rebuildAndWrite();
				}

				server.watcher.on('change', handleChange);
				server.watcher.on('add', handleChange);
				server.watcher.on('unlink', handleUnlink);
			},
		},
	};
}
