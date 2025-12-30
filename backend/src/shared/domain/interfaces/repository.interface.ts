export interface IRepository<T> {
    findAll(): Promise<T[]>;
    findById(id: string): Promise<T | null>;
    create(data: DeepPartial<T>): Promise<T>;
    update(id: string, data: DeepPartial<T>): Promise<T>;
    delete(id: string): Promise<void>;
}

export type DeepPartial<T> = {
    [P in keyof T]?: DeepPartial<T[P]>;
};
