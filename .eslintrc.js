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
    "overrides": [
        {
            "env": {
                "node": true
            },
            files: ["*.ts"],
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
        "@typescript-eslint/no-floating-promises": "off",
        "@typescript-eslint/strict-boolean-expressions": "off",
        "@typescript-eslint/indent": ["warn", 4],
        "@typescript-eslint/no-explicit-any": "off",
        "@typescript-eslint/no-unused-vars": "off",
        "no-async-promise-executor": "off",
        "no-prototype-builtins": "off",
    }
}
