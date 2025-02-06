import antfu from '@antfu/eslint-config'

export default antfu({
    unocss: true,
    markdown: false,
    formatters: {
        css: true,
        html: true,
        markdown: 'prettier',
    },
    stylistic: {
        // https://eslint.style/packages/default
        indent: 4,
        overrides: {
            'style/multiline-ternary': 'off',
            'style/brace-style': 'off',
            'antfu/top-level-function': 'off',
            'antfu/if-newline': 'off',
        },
    },
    javascript: {
        overrides: {
            'no-console': 'warn',
            'no-alert': 'warn',
            'unused-imports/no-unused-vars': 'warn',
            'no-new-func': 'warn',
            'array-callback-return': 'off',
            'unused-imports/no-unused-imports': 'off',
        },
    },
    vue: {
        overrides: {
            'vue/component-name-in-template-casing': [
                'error',
                'PascalCase',
                { ignores: ['micro-app'] },
            ],
        },
    },
    typescript: {
        overrides: {
            'no-restricted-syntax': 'off',
            'ts/no-empty-object-type': 'off',
            'unicorn/consistent-function-scoping': 'off',
            'ts/no-use-before-define': 'warn',
        },
    },
    yaml: {
        overrides: {
            'yaml/indent': 'off',
        },
    },
    ignores: ['src/assets/*', '**/__mocks__/*', 'public/**/*', 'dist/**/*', '**/*.min.js', '**/*.min.ts', 'packages/**/*', '*.lock', 'pnpm.yaml'],
})
