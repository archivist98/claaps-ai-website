import { describe, expect, it } from 'vitest';
import { solutionRecords } from '@/content/solutions';
import { teams } from '@/content/teams';
import { TEAM_IDS } from '@/types/solution';

describe('find solutions by team', () => {
  it('describes every team once', () => {
    expect(teams.map((team) => team.id)).toEqual([...TEAM_IDS]);
  });

  it('gives every solution at least one team, and every team at least one solution', () => {
    for (const record of solutionRecords)
      expect(record.teams?.length, record.slug).toBeGreaterThan(0);
    for (const id of TEAM_IDS) {
      expect(
        solutionRecords.filter((record) => record.teams?.includes(id)).length,
        id,
      ).toBeGreaterThan(0);
    }
  });
});
