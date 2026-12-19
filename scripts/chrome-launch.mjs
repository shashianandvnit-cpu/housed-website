// The flags for every scripted Chrome launch. The mock keychain stops Chrome for Testing asking macOS for "Chromium Safe Storage" on each launch (19 Dec 2026).
export const launchArgs = (...extra) => ['--headless=new', '--use-mock-keychain', '--password-store=basic', ...extra];
