declare const __DEV__: boolean;

// React Native / Metro provide a CommonJS-style `require` at runtime. We use it
// for optional-dependency detection (see `clipboard.ts`).
declare function require(moduleName: string): any;
