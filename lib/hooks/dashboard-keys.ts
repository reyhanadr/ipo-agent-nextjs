export const DASHBOARD_KEYS = {
  all: ['dashboard'] as const,
  stats: () => [...DASHBOARD_KEYS.all, 'stats'] as const,
  docs: (filters: Record<string, any>) => [...DASHBOARD_KEYS.all, 'docs', filters] as const,
  activity: () => [...DASHBOARD_KEYS.all, 'activity'] as const,
};
