module.exports = {
    // Print width
    printWidth: 120,

    // Tab settings
    tabWidth: 4,
    useTabs: false,

    // Semicolons
    semi: true,

    // Quotes
    singleQuote: true,
    quoteProps: 'as-needed',

    // JSX settings (if needed)
    jsxSingleQuote: true,

    // Trailing commas
    trailingComma: 'es5',

    // Bracket spacing
    bracketSpacing: true,
    bracketSameLine: false,

    // Arrow function parentheses
    arrowParens: 'avoid',

    // Range formatting
    rangeStart: 0,
    rangeEnd: Infinity,

    // Parser
    parser: undefined,
    filepath: undefined,
    requirePragma: false,
    insertPragma: false,

    // Prose wrap
    proseWrap: 'preserve',

    // HTML whitespace sensitivity
    htmlWhitespaceSensitivity: 'css',

    // Vue files script and style tags indentation
    vueIndentScriptAndStyle: false,

    // End of line
    endOfLine: 'lf',

    // Embedded language formatting
    embeddedLanguageFormatting: 'auto',

    // Override settings for specific files
    overrides: [
        {
            files: '*.md',
            options: {
                proseWrap: 'always',
                printWidth: 80,
            },
        },
        {
            files: '*.json',
            options: {
                tabWidth: 2,
            },
        },
        {
            files: '*.yml',
            options: {
                tabWidth: 2,
            },
        },
        {
            files: '*.yaml',
            options: {
                tabWidth: 2,
            },
        },
    ],
};