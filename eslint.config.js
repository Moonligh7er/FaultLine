// Flat config. Lints the app code only (src/, App.tsx); the marketing site,
// Supabase functions and native folders are out of scope.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const a11y = require('eslint-plugin-react-native-a11y');

module.exports = defineConfig([
  {
    ignores: ['android/**', 'ios/**', 'supabase/**', 'modal/**', 'website/**', 'scripts/**', 'docs/**', 'node_modules/**', '*.html', '**/*.test.*', '**/__tests__/**'],
  },
  expoConfig,
  {
    files: ['src/**/*.{ts,tsx}', 'App.tsx'],
    plugins: { 'react-native-a11y': a11y },
    // Accessibility rules fail the lint; the general Expo rules stay advisory.
    rules: {
      ...Object.fromEntries(Object.keys(a11y.configs.basic.rules).map((r) => [r, 'error'])),
      // Hints are optional extra speech (not a WCAG requirement); requiring one on
      // every labelled element makes screen readers more verbose, not more usable.
      'react-native-a11y/has-accessibility-hint': 'off',
      // HTML-entity rule; React Native <Text> renders quotes as-is.
      'react/no-unescaped-entities': 'off',
    },
  },
]);
