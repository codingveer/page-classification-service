import { IDomainTransformer, IValidatingTransformer } from '../interfaces/ITransformer';

/**
 * Abstract base class for all transformers
 * Provides common functionality and enforces the transformer contract
 */
export abstract class BaseTransformer<TInput = any, TOutput = any> implements IDomainTransformer<TInput, TOutput> {
    protected domain: string = '';

    /**
     * Set the domain context for the transformer
     */
    setDomain(domain: string): this {
        this.domain = domain;
        return this;
    }

    /**
     * Get the current domain
     */
    protected getDomain(): string {
        return this.domain;
    }

    /**
     * Main transformation method - must be implemented by subclasses
     */
    abstract transform(input: TInput): TOutput | Promise<TOutput>;

    /**
     * Validate input before transformation (optional)
     */
    protected validate(input: TInput): boolean {
        return input !== null && input !== undefined;
    }

    /**
     * Safe transformation with validation
     */
    protected safeTransform(input: TInput): TOutput | Promise<TOutput> {
        if (!this.validate(input)) {
            throw new Error('Invalid input for transformation');
        }
        return this.transform(input);
    }
}

/**
 * Base class for validating transformers
 */
export abstract class ValidatingTransformer<TInput = any, TOutput = any>
    extends BaseTransformer<TInput, TOutput>
    implements IValidatingTransformer<TInput, TOutput> {

    /**
     * Public validation method
     */
    abstract validate(input: TInput): boolean;
}

/**
 * Utility base class for transformers that work with collections
 */
export abstract class CollectionTransformer<TItem = any, TResult = any> extends BaseTransformer<TItem[], TResult[]> {

    /**
     * Transform a single item
     */
    protected abstract transformItem(item: TItem): TResult;

    /**
     * Transform a collection of items
     */
    transform(input: TItem[]): TResult[] {
        if (!Array.isArray(input)) {
            return [];
        }

        return input.map(item => this.transformItem(item));
    }

    /**
     * Transform with filtering
     */
    protected transformWithFilter(input: TItem[], predicate: (item: TItem) => boolean): TResult[] {
        if (!Array.isArray(input)) {
            return [];
        }

        return input.filter(predicate).map(item => this.transformItem(item));
    }
}

/**
 * Composite transformer that chains multiple transformers
 */
export class CompositeTransformer<TInput = any, TOutput = any> extends BaseTransformer<TInput, TOutput> {
    private transformers: BaseTransformer[] = [];

    /**
     * Add a transformer to the chain
     */
    addTransformer(transformer: BaseTransformer): this {
        this.transformers.push(transformer);
        return this;
    }

    /**
     * Remove a transformer from the chain
     */
    removeTransformer(transformer: BaseTransformer): this {
        const index = this.transformers.indexOf(transformer);
        if (index > -1) {
            this.transformers.splice(index, 1);
        }
        return this;
    }

    /**
     * Execute all transformers in sequence
     */
    transform(input: TInput): TOutput {
        return this.transformers.reduce((result, transformer) => {
            return transformer.transform(result);
        }, input as unknown as TOutput);
    }
}