import { seedPlansIfEmpty } from "@/modules/plan";
import { seedCategoriesIfEmpty } from "@/modules/category";
import { seedOffersIfEmpty } from "@/modules/offer";
import { seedDefaultAIProviders } from "@/modules/ai-config";

export interface ISeedTask {
    readonly name: string;
    run(): Promise<unknown>;
}

export interface ISeedLogger {
    log?(message: string): void;
    warn?(message: string, ...args: unknown[]): void;
    error(message: string, ...args: unknown[]): void;
}

export interface SeedExecutionResult {
    success: boolean;
    executed: string[];
    errors: Record<string, unknown>;
}

export class SeedRegistry {
    private tasks: ISeedTask[] = [];

    constructor(initialTasks: ISeedTask[] = []) {
        this.tasks = [...initialTasks];
    }

    public register(task: ISeedTask): void {
        const existingIndex = this.tasks.findIndex((t) => t.name === task.name);
        if (existingIndex >= 0) {
            this.tasks[existingIndex] = task;
        } else {
            this.tasks.push(task);
        }
    }

    public registerMany(tasks: ISeedTask[]): void {
        for (const task of tasks) {
            this.register(task);
        }
    }

    public getTasks(): ReadonlyArray<ISeedTask> {
        return [...this.tasks];
    }

    public clear(): void {
        this.tasks = [];
    }

    public async runAll(logger: ISeedLogger = console): Promise<SeedExecutionResult> {
        const executed: string[] = [];
        const errors: Record<string, unknown> = {};

        for (const task of this.tasks) {
            try {
                await task.run();
                executed.push(task.name);
            } catch (seedError) {
                errors[task.name] = seedError;
                logger.error(`⚠️ Failed to verify or seed ${task.name} on startup:`, seedError);
            }
        }

        return {
            success: Object.keys(errors).length === 0,
            executed,
            errors,
        };
    }
}

export const defaultSeedTasks: ISeedTask[] = [
    {
        name: "standard plans",
        run: seedPlansIfEmpty,
    },
    {
        name: "promotional offers",
        run: seedOffersIfEmpty,
    },
    {
        name: "standard categories",
        run: seedCategoriesIfEmpty,
    },
    {
        name: "default AI providers",
        run: seedDefaultAIProviders,
    },
];

export const seedRegistry = new SeedRegistry(defaultSeedTasks);

export async function seed(registry: SeedRegistry = seedRegistry): Promise<void> {
    await registry.runAll();
}

export { seed as seedDatabase };
export default seed;
