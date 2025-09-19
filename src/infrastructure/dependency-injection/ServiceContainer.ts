/**
 * Product Aggregator Service Container
 * Manages dependency injection for the product catalog aggregation system
 * Supports singleton, transient, and scoped service lifetimes
 */

type ServiceIdentifier = string | symbol;
type ServiceFactory<TService = any> = () => TService;
type ServiceInstance<TService = any> = TService;

export enum ServiceLifecycle {
    SINGLETON = 'singleton',
    TRANSIENT = 'transient',
    SCOPED = 'scoped'
}

interface ServiceRegistration<TService = any> {
    factory: ServiceFactory<TService>;
    lifecycle: ServiceLifecycle;
    instance?: ServiceInstance<TService>;
}

export class ServiceContainer {
    private readonly registrations = new Map<ServiceIdentifier, ServiceRegistration>();
    private readonly scopedInstances = new Map<ServiceIdentifier, ServiceInstance>();

    registerService<TService>(
        identifier: ServiceIdentifier,
        factory: ServiceFactory<TService>,
        lifecycle: ServiceLifecycle = ServiceLifecycle.TRANSIENT
    ): void {
        this.registrations.set(identifier, {
            factory,
            lifecycle,
            instance: undefined
        });
    }

    registerSingleton<TService>(identifier: ServiceIdentifier, factory: ServiceFactory<TService>): void {
        this.registerService(identifier, factory, ServiceLifecycle.SINGLETON);
    }

    registerTransient<TService>(identifier: ServiceIdentifier, factory: ServiceFactory<TService>): void {
        this.registerService(identifier, factory, ServiceLifecycle.TRANSIENT);
    }

    registerScoped<TService>(identifier: ServiceIdentifier, factory: ServiceFactory<TService>): void {
        this.registerService(identifier, factory, ServiceLifecycle.SCOPED);
    }

    resolveService<TService>(identifier: ServiceIdentifier): TService {
        const registration = this.registrations.get(identifier);
        if (!registration) {
            throw new Error(`Service '${String(identifier)}' is not registered in the container`);
        }

        switch (registration.lifecycle) {
            case ServiceLifecycle.SINGLETON:
                if (!registration.instance) {
                    registration.instance = registration.factory();
                }
                return registration.instance as TService;

            case ServiceLifecycle.SCOPED:
                if (!this.scopedInstances.has(identifier)) {
                    this.scopedInstances.set(identifier, registration.factory());
                }
                return this.scopedInstances.get(identifier) as TService;

            case ServiceLifecycle.TRANSIENT:
            default:
                return registration.factory() as TService;
        }
    }

    isServiceRegistered(identifier: ServiceIdentifier): boolean {
        return this.registrations.has(identifier);
    }

    clearScopedServices(): void {
        this.scopedInstances.clear();
    }

    dispose(): void {
        this.registrations.clear();
        this.scopedInstances.clear();
    }

    // Backward compatibility methods
    register<T>(key: ServiceIdentifier, factory: ServiceFactory<T>, lifetime?: ServiceLifecycle): void {
        this.registerService(key, factory, lifetime);
    }

    resolve<T>(key: ServiceIdentifier): T {
        return this.resolveService<T>(key);
    }

    isRegistered(key: ServiceIdentifier): boolean {
        return this.isServiceRegistered(key);
    }

    clearScope(): void {
        this.clearScopedServices();
    }
}

export const productAggregatorContainer = new ServiceContainer();

// Backward compatibility
export const container = productAggregatorContainer;
export const ServiceLifetime = ServiceLifecycle;