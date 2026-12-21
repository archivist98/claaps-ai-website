import type { TeamId } from '@/types/solution';

export interface Team {
  id: TeamId;
  name: string;
  /** What the team wants done, in its own terms. */
  need: string;
}

/**
 * "Find solutions by team": a truthful route for visitors who think in terms of
 * their own department. It claims no industry experience; solutions join a team
 * through the `teams` field on their record.
 */
export const teams: Team[] = [
  {
    id: 'customer-service',
    name: 'Customer service and contact centres',
    need: 'Answer questions consistently and get each call to the right person.',
  },
  {
    id: 'finance-operations',
    name: 'Finance, procurement and back office',
    need: 'Check requests and documents against your rules before they move on.',
  },
  {
    id: 'people',
    name: 'HR and recruitment',
    need: 'Answer policy questions the same way every time and review applications against agreed criteria.',
  },
  {
    id: 'planning',
    name: 'Operations and planning',
    need: 'Plan staff, stock and capacity with forecasts that show their likely range.',
  },
];
