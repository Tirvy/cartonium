import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    'vue/multi-word-component-names': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    // Legacy formatting rules; enabling them would create a repo-wide diff.
    'vue/html-self-closing': 'off',
    'vue/first-attribute-linebreak': 'off',
    'vue/attributes-order': 'off',
    'vue/v-slot-style': 'off',
    'import/first': 'off',
    '@typescript-eslint/consistent-type-imports': 'off',
    // Used intentionally for a module augmentation shim.
    '@typescript-eslint/no-empty-object-type': 'off',
    // Vue 3 allows multiple root nodes; several pages already use them.
    'vue/no-multiple-template-root': 'off',
    'vue/no-mutating-props': 'off',
    'vue/no-v-text-v-html-on-component': 'off',
    '@typescript-eslint/unified-signatures': 'off',
    'vue/valid-v-for': 'warn',
    // Vuetify uses dot-separated slot names such as `v-slot:item.actions`.
    'vue/valid-v-slot': 'off',
    'no-console': 'off',
  },
})
