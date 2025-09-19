type ServiceKey = string | symbol;
type ServiceFactory<T = any> = () => T;
type ServiceInstance<T = any> = T;

export enum ServiceLifetime {
    SINGLETON = 'singleton',
    TRANSIENT = 'transient',
    SCOPED = 'scoped'
}

interface ServiceRegistration<T = any> {
    factory: ServiceFactory<T>;
    lifetime: ServiceLifetime;
    instance?: ServiceInstance<T>;
}

export class Container {
    private services = new Map<ServiceKey, ServiceRegistration>();
    private scopedInstances = new Map<ServiceKey, ServiceInstance>();

    register<T>(
        key: ServiceKey,
        factory: ServiceFactory<T>,
        lifetime: ServiceLifetime = ServiceLifetime.TRANSIENT
    ): void {
        this.services.set(key, {
            factory,
            lifetime,
            instance: undefined
        });
    }

    registerSingleton<T>(key: ServiceKey, factory: ServiceFactory<T>): void {
        this.register(key, factory, ServiceLifetime.SINGLETON);
    }

    registerTransient<T>(key: ServiceKey, factory: ServiceFactory<T>): void {
        this.register(key, factory, ServiceLifetime.TRANSIENT);
    }

    registerScoped<T>(key: ServiceKey, factory: ServiceFactory<T>): void {
        this.register(key, factory, ServiceLifetime.SCOPED);
    }

    resolve<T>(key: ServiceKey): T {
        const registration = this.services.get(key);
        if (!registration) {
            throw new Error(`Service '${String(key)}' is not registered`);
        }

        switch (registration.lifetime) {
            case ServiceLifetime.SINGLETON:
                if (!registration.instance) {
                    registration.instance = registration.factory();
                }
                return registration.instance as T;

            case ServiceLifetime.SCOPED:
                if (!this.scopedInstances.has(key)) {
                    this.scopedInstances.set(key, registration.factory());
                }
                return this.scopedInstances.get(key) as T;

            case ServiceLifetime.TRANSIENT:
            default:
                return registration.factory() as T;
        }
    }

    isRegistered(key: ServiceKey): boolean {
        return this.services.has(key);
    }

    clearScope(): void {
        this.scopedInstances.clear();
    }

    dispose(): void {
        this.services.clear();
        this.scopedInstances.clear();
    }
}

export const container = new Container();