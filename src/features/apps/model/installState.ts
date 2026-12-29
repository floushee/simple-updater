export type InstallProblem = 'download' | 'checksum' | 'conflict' | 'storage' | 'install';

export type InstallState =
  | { status: 'idle' }
  | { status: 'downloading'; packageName: string; percent: number }
  /** Downloaded; Android installs it and may ask the user. */
  | { status: 'installing'; packageName: string }
  | { status: 'failed'; packageName: string; problem: InstallProblem };

const PROBLEMS: Record<string, InstallProblem> = {
  ERR_DOWNLOAD: 'download',
  ERR_CHECKSUM: 'checksum',
  ERR_CONFLICT: 'conflict',
  ERR_STORAGE: 'storage',
};

/** The state after a failed install. Cancelling is the user's choice, not a problem. */
export function toFailedState(packageName: string, error: unknown): InstallState {
  const code = (error as { code?: string } | null)?.code ?? '';
  if (code === 'ERR_CANCELLED') return { status: 'idle' };
  return { status: 'failed', packageName, problem: PROBLEMS[code] ?? 'install' };
}
