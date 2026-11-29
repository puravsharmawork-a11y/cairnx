export type Result<T = undefined> = ({ ok: true } & (T extends undefined ? {} : { data: T })) | { ok: false; error: string; status?: number };
export const good = <T,>(data?: T) => ({ ok: true as const, data }) as any;
export const bad = (error = "Please check the details and try again.", status = 400) => ({ ok: false as const, error, status });
