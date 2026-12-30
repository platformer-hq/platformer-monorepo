import { fileURLToPath } from 'node:url';

/**
 * Stylelint looks extended configs up from the linted workspace, which doesn't depend on them.
 */
const resolveConfig = name => fileURLToPath(import.meta.resolve(name));

/** @type {import('stylelint').Config} */
export default {
  extends: [
    resolveConfig('stylelint-config-standard-scss'),
    resolveConfig('stylelint-config-recommended-vue/scss'),
  ],
  ignoreFiles: ['**/.nuxt/**', '**/.output/**', '**/.netlify/**', '**/dist/**'],
  overrides: [
    {
      // Components use token variables instead of raw colors.
      files: ['**/*.vue'],
      rules: {
        'color-named': 'never',
        'color-no-hex': true,
      },
    },
  ],
  // Every disable comment must explain itself: `-- <reason>`.
  reportDescriptionlessDisables: true,
  reportInvalidScopeDisables: true,
  reportNeedlessDisables: true,
  rules: {
    // Tailwind directives are not used inside component styles.
    'at-rule-disallowed-list': ['apply', 'reference'],
    'declaration-no-important': true,
    // Insets go through the variables of the scss layer.
    'declaration-property-value-disallowed-list': [
      { '/.*/': ['/--(tg-viewport-)?(content-)?safe-area-inset-/', '/--sum-inset-/'] },
      { message: 'Use `insets.$top`, `insets.$bottom`, … instead of the inset variables' },
    ],
    'keyframes-name-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Expected keyframe name "%s" to be camelCase' },
    ],
    // Reduced motion goes through the mixins of the scss layer. The theme is Telegram's one, not
    // the system one.
    'media-feature-name-disallowed-list': [
      ['prefers-color-scheme', 'prefers-reduced-motion'],
      {
        message: name => (
          name === 'prefers-reduced-motion'
            ? 'Use the `motion.reduced` / `motion.normal` mixins instead of "prefers-reduced-motion"'
            : 'The theme follows Telegram, not the system: "prefers-color-scheme" is not used'
        ),
      },
    ],
    'scss/at-mixin-pattern': null,
    // Tailwind directives used in global stylesheets.
    'scss/at-rule-no-unknown': [
      true,
      { ignoreAtRules: ['source', 'theme', 'utility', 'variant', 'custom-variant', 'plugin'] },
    ],
    'scss/dollar-variable-pattern': null,
    // CSS module class names are short and camelCase: `.root`, `.qrCodeStub`.
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Expected class selector "%s" to be camelCase' },
    ],
    // Keep specificity low: a selector is a single class.
    'selector-max-class': 1,
    'selector-max-compound-selectors': 1,
    'selector-max-id': 0,
    // Only pseudo-classes and pseudo-elements may be nested: `&:hover`, `&::after`.
    'selector-nested-pattern': [
      /^&::?[a-z-]+(\(.*\))?(,\s*&::?[a-z-]+(\(.*\))?)*$/,
      { message: 'Expected nested selector "%s" to be a pseudo-class or pseudo-element' },
    ],
  },
};
