module.exports = {
    "parser": "@typescript-eslint/parser",
    "env": {
        "browser": true,
        "es2021": true,
        "node": true
    },
    "extends": [
        "eslint:recommended",
        "plugin:@typescript-eslint/eslint-recommended",
        "plugin:@typescript-eslint/recommended"
    ],
    "plugins": [
        "@typescript-eslint"
    ],
    "overrides": [
        {
            "env": {
                "node": true
            },
            files: ["*.ts", "*.js"],
            parserOptions: {
                project: "./tsconfig.json",
            },
        }
    ],
    "parserOptions": {
        "ecmaVersion": "2020",
        "sourceType": "module"
    },
    "globals": {
        Atomics: "readonly",
        SharedArrayBuffer: "readonly",
    },
    "rules": {

        // TypeScript specific rules
        "@typescript-eslint/no-floating-promises": "warn",
        "@typescript-eslint/strict-boolean-expressions": "off",
        "@typescript-eslint/indent": "off", // Let prettier handle indentation
        "@typescript-eslint/no-explicit-any": "warn",
        "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
        "@typescript-eslint/explicit-function-return-type": "off",
        "@typescript-eslint/explicit-module-boundary-types": "off",
        "@typescript-eslint/no-non-null-assertion": "warn",
        "@typescript-eslint/prefer-const": "error",
        "@typescript-eslint/no-var-requires": "error",

        // Code quality rules
        "no-async-promise-executor": "warn",
        "no-prototype-builtins": "warn",
        "no-console": "warn",
        "no-debugger": "error",
        "no-duplicate-imports": "error",
        "no-unreachable": "error",
        "no-unused-expressions": "error",
        "prefer-const": "error",
        "prefer-template": "error",
        "no-var": "error",

        // Best practices
        "eqeqeq": ["error", "always"],
        "curly": ["error", "all"],
        "no-eval": "error",
        "no-implied-eval": "error",
        "no-new-func": "error",
        "no-return-assign": "error",
        "no-sequences": "error",
        "no-throw-literal": "error",
        "no-unmodified-loop-condition": "error",
        "no-unused-labels": "error",
        "no-useless-call": "error",
        "no-useless-concat": "error",
        "no-useless-escape": "error",
        "no-useless-return": "error",
        "radix": "error",
        "require-await": "error",

        // Node.js specific
        "no-path-concat": "error",
        "no-process-exit": "error",

        // Security rules
        "no-new-func": "error",
        "no-implied-eval": "error",
        "no-eval": "error",
        "no-script-url": "error",
        "no-new-wrappers": "error",
        "no-caller": "error",
        "no-with": "error",

        // Style (handled by prettier, but some logical rules)
        "max-len": ["warn", { "code": 120, "ignoreComments": true, "ignoreStrings": true }],
        "max-lines": ["warn", { "max": 500, "skipComments": true }],
        "max-lines-per-function": ["warn", { "max": 100, "skipComments": true }],
        "complexity": ["warn", 15],
        "max-depth": ["warn", 4],
        "max-nested-callbacks": ["warn", 4],
        "max-params": ["warn", 5]
    },
    "ignorePatterns": [
        "node_modules/",
        "dist/",
        "build/",
        "coverage/",
        "*.min.js"
    ]
}
