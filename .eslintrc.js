module.exports = {
    "env": {
        "browser": true,
        "es2021": true,
        "node": true
    },
    "extends": "standard-with-typescript",
    "overrides": [
        {
            "env": {
                "node": true
            },
            files: ["*.ts"],
            parserOptions: {
                project: "./tsconfig.json",
            },
            // "parserOptions": {
            //     "sourceType": "script"
            // }
        }
    ],
    "parserOptions": {
        "ecmaVersion": "latest",
        "sourceType": "module"
    },
    "globals": {
        Atomics: "readonly",
        SharedArrayBuffer: "readonly",
      },
    "rules": {
        "no-unused-vars": [
            "error",
            { argsIgnorePattern: "next", ignoreRestSiblings: true },
        ],
        // "@typescript-eslint/no-floating-promises": "off",
        "@typescript-eslint/strict-boolean-expressions": "off"
    }
}
