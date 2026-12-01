declare global {
	interface Window {
		skinUpdateColorScheme: (() => void) | undefined;
	}
	/** added in BaseLayout inline head script */
	function skinIsDarkMode(): boolean;
	/** added in BaseLayout inline head script */
	function skinIsEn(): boolean;
}

export {};
