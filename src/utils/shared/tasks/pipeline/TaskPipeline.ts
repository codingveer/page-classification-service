/**
 * Pipeline Task Interface
 */
export interface IPipelineTask<TInput = any, TOutput = any> {
    execute(input: TInput, context: TaskContext): Promise<TOutput> | TOutput;
    getName(): string;
    canExecute(input: TInput, context: TaskContext): boolean;
}

/**
 * Task Context for sharing data between pipeline steps
 */
export interface TaskContext {
    [key: string]: any;
    readonly startTime: number;
    readonly taskId: string;
}

/**
 * Pipeline execution result
 */
export interface PipelineResult<T = any> {
    success: boolean;
    data: T;
    error?: Error;
    executedTasks: string[];
    skippedTasks: string[];
    executionTime: number;
    context: TaskContext;
}

/**
 * Pipeline configuration options
 */
export interface PipelineOptions {
    continueOnError?: boolean;
    timeout?: number;
    parallel?: boolean;
    retryCount?: number;
}

/**
 * Task Pipeline Implementation
 */
export class TaskPipeline<TInput = any, TOutput = any> {
    private tasks: IPipelineTask[] = [];
    private options: PipelineOptions;

    constructor(options: PipelineOptions = {}) {
        this.options = {
            continueOnError: false,
            timeout: 30000, // 30 seconds default
            parallel: false,
            retryCount: 0,
            ...options,
        };
    }

    /**
     * Add a task to the pipeline
     */
    addTask(task: IPipelineTask): this {
        this.tasks.push(task);
        return this;
    }

    /**
     * Add multiple tasks to the pipeline
     */
    addTasks(tasks: IPipelineTask[]): this {
        this.tasks.push(...tasks);
        return this;
    }

    /**
     * Remove a task from the pipeline
     */
    removeTask(taskName: string): this {
        this.tasks = this.tasks.filter(task => task.getName() !== taskName);
        return this;
    }

    /**
     * Execute the pipeline
     */
    async execute(input: TInput, initialContext: Partial<TaskContext> = {}): Promise<PipelineResult<TOutput>> {
        const context: TaskContext = {
            startTime: Date.now(),
            taskId: this.generateTaskId(),
            ...initialContext,
        };

        const result: PipelineResult<TOutput> = {
            success: true,
            data: input as any,
            executedTasks: [],
            skippedTasks: [],
            executionTime: 0,
            context,
        };

        try {
            if (this.options.parallel) {
                result.data = await this.executeParallel(input, context, result);
            } else {
                result.data = await this.executeSequential(input, context, result);
            }
        } catch (error) {
            result.success = false;
            result.error = error instanceof Error ? error : new Error(String(error));
        } finally {
            result.executionTime = Date.now() - context.startTime;
        }

        return result;
    }

    /**
     * Execute tasks sequentially
     */
    private async executeSequential(
        input: TInput,
        context: TaskContext,
        result: PipelineResult<TOutput>
    ): Promise<TOutput> {
        let data = input;

        for (const task of this.tasks) {
            try {
                if (task.canExecute(data, context)) {
                    data = await this.executeWithRetry(task, data, context);
                    result.executedTasks.push(task.getName());
                } else {
                    result.skippedTasks.push(task.getName());
                }
            } catch (error) {
                if (!this.options.continueOnError) {
                    throw error;
                }
                console.error(`Task ${task.getName()} failed:`, error);
            }
        }

        return data as unknown as TOutput;
    }

    /**
     * Execute tasks in parallel
     */
    private async executeParallel(
        input: TInput,
        context: TaskContext,
        result: PipelineResult<TOutput>
    ): Promise<TOutput> {
        const promises = this.tasks.map(async (task) => {
            try {
                if (task.canExecute(input, context)) {
                    const taskResult = await this.executeWithRetry(task, input, context);
                    result.executedTasks.push(task.getName());
                    return { task: task.getName(), data: taskResult };
                } else {
                    result.skippedTasks.push(task.getName());
                    return { task: task.getName(), data: null };
                }
            } catch (error) {
                if (!this.options.continueOnError) {
                    throw error;
                }
                console.error(`Task ${task.getName()} failed:`, error);
                return { task: task.getName(), data: null, error };
            }
        });

        const results = await Promise.allSettled(promises);

        // Merge results (this is a simplified approach - real implementation would depend on use case)
        const mergedData = results.reduce((acc, curr) => {
            if (curr.status === 'fulfilled' && curr.value.data) {
                return { ...acc, ...curr.value.data };
            }
            return acc;
        }, input);

        return mergedData as unknown as TOutput;
    }

    /**
     * Execute task with retry logic
     */
    private async executeWithRetry<T>(
        task: IPipelineTask,
        input: T,
        context: TaskContext
    ): Promise<T> {
        let lastError: Error;
        const maxAttempts = this.options.retryCount + 1;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                if (this.options.timeout) {
                    return await this.executeWithTimeout(task, input, context);
                } else {
                    return await task.execute(input, context);
                }
            } catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));

                if (attempt === maxAttempts) {
                    break;
                }

                // Wait before retry (exponential backoff)
                await this.delay(Math.pow(2, attempt - 1) * 1000);
            }
        }

        throw lastError;
    }

    /**
     * Execute task with timeout
     */
    private async executeWithTimeout<T>(
        task: IPipelineTask,
        input: T,
        context: TaskContext
    ): Promise<T> {
        return new Promise((resolve, reject) => {
            const timeoutId = setTimeout(() => {
                reject(new Error(`Task ${task.getName()} timed out after ${this.options.timeout}ms`));
            }, this.options.timeout);

            Promise.resolve(task.execute(input, context))
                .then(result => {
                    clearTimeout(timeoutId);
                    resolve(result);
                })
                .catch(error => {
                    clearTimeout(timeoutId);
                    reject(error);
                });
        });
    }

    /**
     * Generate unique task ID
     */
    private generateTaskId(): string {
        return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Delay helper
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get pipeline statistics
     */
    getStats(): { taskCount: number; taskNames: string[] } {
        return {
            taskCount: this.tasks.length,
            taskNames: this.tasks.map(task => task.getName()),
        };
    }
}