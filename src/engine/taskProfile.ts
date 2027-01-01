// Only enabled in local profiling builds. No telemetry or task data.
export const profiling = import.meta.env.VITE_PROFILE_TASKS === '1';

export function taskMark(name: string) {
  if (profiling) performance.mark('task:' + name);
}
