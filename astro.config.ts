import { defineConfig, envField, fontProviders } from 'astro/config';
import fluidVariables from './astro-fluid-variables';

export default defineConfig({
	site: 'https://asasinmode.com',
	integrations: [
		fluidVariables({
			maxViewport: 1440,
		}),
	],
	i18n: {
		locales: ['pl', 'en'],
		defaultLocale: 'pl',
		routing: {
			prefixDefaultLocale: false,
		},
	},
	fonts: [
		{
			provider: fontProviders.bunny(),
			name: 'Atkinson Hyperlegible Next',
			cssVariable: '--font-atkinson-hyperlegible-next',
			weights: [400, 500, 700],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
	],
	env: {
		schema: {
			CV_IMAGE: envField.string({
				context: 'server',
				access: 'public',
				optional: true,
				default: 'https://picsum.photos/200',
			}),
			CV_PHONE: envField.string({
				context: 'server',
				access: 'public',
				optional: true,
				default: '123 456 789',
			}),
			CV_MID_2022: envField.string({
				context: 'server',
				access: 'public',
				optional: true,
				default: 'CompanyName',
			}),
			CV_LOCATION: envField.string({
				context: 'server',
				access: 'public',
				optional: true,
				default: 'City, 12-456',
			}),
		},
	},
});
