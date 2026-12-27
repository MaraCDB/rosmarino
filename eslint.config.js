import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['reference/', '.superpowers/'] },
  js.configs.recommended,
  { files: ['site/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['test/**/*.js', 'eslint.config.js'], languageOptions: { globals: globals.node } },
  {
    files: ['site/data.js', 'site/rules.js', 'site/save.js'],
    rules: {
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'Date'],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random' }],
    },
  },
];
