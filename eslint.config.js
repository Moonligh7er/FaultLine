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
      // React's compiler-era hook rules arrived as errors with Expo SDK 58's
      // config. They flag older patterns (Animated.Value refs read in render,
      // functions declared below the effect that calls them). Advisory until
      // those screens are reworked and checked on a device.
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      // Can't follow expo-notifications' compiled enum re-exports (AndroidImportance
      // is exported at runtime; tsc checks the names).
      'import/namespace': 'off',
    },
  },
]);
