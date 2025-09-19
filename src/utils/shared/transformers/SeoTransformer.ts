import { SeoTransformerComposite } from './composite/SeoTransformerComposite';

/**
 * Refactored SeoTransformer that maintains backward compatibility
 * while using the new modular architecture internally
 *
 * This is a drop-in replacement for the original SeoTransformer.
 * The original monolithic implementation has been split into specialized
 * transformers that are composed together to maintain the same API.
 *
 * Benefits of the refactored approach:
 * - Single Responsibility Principle: Each transformer handles one concern
 * - Better testability: Individual transformers can be unit tested
 * - Improved maintainability: Smaller, focused classes
 * - Enhanced extensibility: New transformers can be easily added
 * - Composition over inheritance: Flexible transformer combinations
 */
export default class SeoTransformer extends SeoTransformerComposite {
    constructor() {
        super();
    }
}

// Export the class as both default and named export for maximum compatibility
export { SeoTransformer };