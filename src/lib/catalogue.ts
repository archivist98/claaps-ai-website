import {
  CAPABILITY_IDS,
  TEAM_IDS,
  type CapabilityId,
  type SolutionRecord,
  type SolutionSummary,
} from '@/types/solution';
import { VISUAL_IDS } from '@/types/visual';

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentError';
  }
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function requireText(record: SolutionRecord, field: string, value: string | undefined) {
  if (!value || !value.trim()) {
    throw new ContentError(`Solution "${record.slug}" is missing "${field}".`);
  }
}

function requireList(
  record: SolutionRecord,
  field: string,
  list: readonly unknown[] | undefined,
  min: number,
  max: number,
) {
  const count = list?.length ?? 0;
  if (count < min || count > max) {
    throw new ContentError(
      `Solution "${record.slug}" needs ${min}–${max} ${field}; it has ${count}.`,
    );
  }
}

/**
 * Validates every record, including withheld ones, and returns them unchanged.
 * Throws a ContentError on the first problem so a bad record fails the build
 * instead of publishing a broken page.
 */
export function validateSolutions(records: readonly SolutionRecord[]): SolutionRecord[] {
  const owners = new Map<string, string>();

  for (const record of records) {
    if (!SLUG_PATTERN.test(record.slug)) {
      throw new ContentError(
        `Solution "${record.name}" has slug "${record.slug}". Use lowercase words joined by hyphens.`,
      );
    }
    const owner = owners.get(record.slug);
    if (owner !== undefined) {
      throw new ContentError(
        `Duplicate slug "${record.slug}" is used by "${owner}" and "${record.name}". Each solution needs its own slug.`,
      );
    }
    owners.set(record.slug, record.name);

    requireText(record, 'name', record.name);
    requireText(record, 'audience', record.audience);
    requireText(record, 'problem', record.problem);
    requireText(record, 'summary', record.summary);
    requireText(record, 'visual.description', record.visual?.description);
    if (!VISUAL_IDS.includes(record.visual?.image)) {
      throw new ContentError(
        `Solution "${record.slug}" uses unknown image "${String(record.visual?.image)}". Add it to src/types/visual.ts and run npm run visuals.`,
      );
    }
    requireList(record, 'problem paragraphs', record.problemDetail, 1, 4);
    requireList(record, 'solution paragraphs', record.solution, 1, 4);
    requireList(record, 'features', record.features, 4, 8);
    requireList(record, 'workflow steps', record.workflow, 3, 6);
    requireList(record, 'categories', record.categories, 1, CAPABILITY_IDS.length);

    for (const category of record.categories) {
      if (!CAPABILITY_IDS.includes(category)) {
        throw new ContentError(`Solution "${record.slug}" uses unknown category "${category}".`);
      }
    }
    for (const team of record.teams ?? []) {
      if (!TEAM_IDS.includes(team)) {
        throw new ContentError(`Solution "${record.slug}" uses unknown team "${team}".`);
      }
    }
    for (const item of record.evidence ?? []) {
      if (!item.source.trim() || !item.approvedBy.trim()) {
        throw new ContentError(
          `Evidence "${item.label}" on "${record.slug}" needs a source and an approver before it can be published.`,
        );
      }
    }
    if (record.demo?.kind === 'route' && record.demo.scenarios.length < 2) {
      throw new ContentError(`The demonstration on "${record.slug}" needs at least two scenarios.`);
    }
  }

  return [...records];
}

/** Public records in catalogue order. Withheld records are dropped here. */
export function selectPublic(records: readonly SolutionRecord[]): SolutionRecord[] {
  return validateSolutions(records)
    .filter((record) => record.visibility === 'public')
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

/** The fields client components need, and nothing else. */
export function toSummary(record: SolutionRecord): SolutionSummary {
  return {
    slug: record.slug,
    name: record.name,
    kind: record.kind,
    audience: record.audience,
    problem: record.problem,
    summary: record.summary,
    categories: [...record.categories],
    visual: { ...record.visual },
  };
}

/** Capability ids that have at least one public solution, in canonical order. */
export function usedCategories(
  records: readonly Pick<SolutionRecord, 'categories'>[],
): CapabilityId[] {
  const used = new Set(records.flatMap((record) => record.categories));
  return CAPABILITY_IDS.filter((id) => used.has(id));
}
