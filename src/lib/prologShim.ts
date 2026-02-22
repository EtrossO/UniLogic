// src/lib/prologShim.ts
const g = (typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {})) as any;
g.tau_file_system = g.tau_file_system || {};
g.tau_user_input = g.tau_user_input || {};
g.tau_user_output = g.tau_user_output || {};
export {};
