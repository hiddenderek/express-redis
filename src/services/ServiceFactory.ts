import RedisService from "./redisService";

type Constructor<T> = new (...args: any[]) => T;

type ServiceResult<T> = {
  data: T | null;
  error: { code: number, message: string } | null;
};

type WrappedService<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<ServiceResult<Awaited<R>>>
    : T[K];
};

export default class ServiceFactory<T extends Object> {


    static async CreateWithRedis<T extends Object>(Service: Constructor<T>) {
        const redisClient = new RedisService();

        await redisClient.connect()
        const instance = new Service(redisClient);

        const safeInstance = this.wrapService(instance);
        
        return safeInstance;
    }

    private static wrapService<T extends Object>(instance: T): WrappedService<T> {
        return new Proxy(instance, {
            get(target, prop, receiver) {
                const original = Reflect.get(target, prop, receiver);

                if (typeof original !== 'function') {
                    return original;
                }

                return async (...args: any[]): Promise<ServiceResult<T>> => {
                    try {
                        const result = original.apply(target, args);
                        const data = result instanceof Promise ? await result : result;

                        return { data, error: null };
                    } catch (error) {
                        console.error(`[Service Error] ${String(prop)} failed:`, error);
                        // TODO: add error classes in service layer and return error codes from that
                        
                        return { data: null, error: { code: 500, message: 'Internal Server Error'} };
                    }
                };
            }
        }) as WrappedService<T>;
    }
}