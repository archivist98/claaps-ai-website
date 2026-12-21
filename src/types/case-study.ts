/**
 * Case studies follow one structure: problem → approach → result.
 * `example` records illustrate the structure and never claim outcomes;
 * `approved` records need the client's written approval before publication,
 * recorded in `approval`. An `approved` record without a complete approval is
 * never published (src/lib/evidence.ts).
 */
export interface CaseStudy {
  slug: string;
  title: string;
  kind: 'example' | 'approved';
  /** The related solution, if one is published. */
  solutionSlug?: string;
  /** Approved client name and context. Omit for examples. */
  client?: string;
  problem: string;
  approach: string[];
  deliveredSolution?: string;
  technologies?: string[];
  /** Only approved client work may refer to a separately cleared project image. */
  visual?: { path: `/images/work/${string}`; alt: string; width: number; height: number };
  result: {
    heading: string;
    /** Verified outcomes for approved studies; what would be measured for examples. */
    points: string[];
  };
  /** Who approved publication, and when. Required for `approved` records. */
  approval?: { approvedBy: string; date: string };
}

/**
 * An industry page entry. Published only with a recorded approval, because
 * naming an industry implies experience in it.
 */
export interface Industry {
  slug: string;
  name: string;
  summary: string;
  /** Public solutions that apply, by slug. Unknown or withheld slugs are dropped. */
  solutionSlugs: string[];
  approval?: { approvedBy: string; date: string };
}

/**
 * A proposed case study that is not approved. Only its working name and status
 * exist in the repository; no client details, outcomes or images. Shown only in
 * a build made with CLAAPS_REVIEW_PLACEHOLDERS=show, labelled as review-only.
 */
export interface ReviewPlaceholder {
  id: string;
  name: string;
  status: string;
}
