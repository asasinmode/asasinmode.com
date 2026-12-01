import { defineConfig } from 'vite-plus';

export default defineConfig({
	fmt: {
		astro: true,
		printWidth: 240,
		semi: true,
		singleQuote: true,
		useTabs: true,
		tabWidth: 2,
		trailingComma: 'all',
		endOfLine: 'lf',
		sortImports: {
			newlinesBetween: false,
		},
		ignorePatterns: ['dist/**', '.astro/**'],
	},
	lint: {
		plugins: ['oxc', 'eslint', 'import', 'node', 'unicorn', 'promise', 'typescript'],
		ignorePatterns: ['dist/**', '.astro/**'],
		options: {
			typeAware: true,
			typeCheck: true,
		},
		rules: {
			'prefer-const': ['warn', { destructuring: 'all' }],
			'no-unused-expressions': 'off',
			'no-unsafe-optional-chaining': 'off',
			'no-unused-vars': 'off',
			'no-dupe-keys': 'off',
			'no-console': ['warn', { allow: ['warn', 'error'] }],
			'object-shorthand': ['warn', 'always'],
			'typescript/consistent-type-imports': 'error',
			'typescript/consistent-type-exports': 'warn',
			'typescript/consistent-type-definitions': ['warn', 'interface'],
			// disabled because TypeScript already covers most of these or they aren't desired
			'typescript/no-non-null-asserted-optional-chain': 'off',
			'typescript/no-floating-promises': 'off',
			'typescript/unbound-method': 'off',
			'typescript/restrict-template-expressions': 'off',
			'typescript/no-base-to-string': 'off',
			'typescript/no-useless-default-assignment': 'off',
			'typescript/no-for-in-array': 'off',
			'typescript/await-thenable': 'off',
			'typescript/no-misused-spread': 'off',
			// disabled for lint performance
			'typescript/no-duplicate-type-constituents': 'off',
			'typescript/no-redundant-type-constituents': 'off',
		},
	},
});
