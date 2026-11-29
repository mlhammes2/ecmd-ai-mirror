export function parseRfc4180(text: string): string[][];
export function serializeRfc4180(headers: string[], rows: string[][]): string;
export function attachEcmdCmsMiddleware(middlewares: { use: (route: string, fn: (req: any, res: any, next?: any) => void) => void }, viteServer?: any): void;
