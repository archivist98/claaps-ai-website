import { describe, expect, it } from 'vitest';
import {
  checkedClauseId,
  policyAnswers,
  policyClauses,
  policyQuestions,
} from '@/content/demos/policy-answer';
import { solutionRecords } from '@/content/solutions';
import type { RouteScenario, SolutionRecord } from '@/types/solution';

const record = (slug: string): SolutionRecord => {
  const found = solutionRecords.find((item) => item.slug === slug);
  if (!found) throw new Error(`missing ${slug}`);
  return found;
};

const scenarios = (slug: string): RouteScenario[] => {
  const demo = record(slug).demo;
  if (demo?.kind !== 'route') throw new Error(`${slug} has no route example`);
  return demo.scenarios;
};

const summary = (items: RouteScenario[]) =>
  items.map((item) => [item.id, item.result.outcome, item.result.destination]);

describe('policy answer example', () => {
  const clause = policyClauses.find((item) => item.id === checkedClauseId);

  it('has exactly two questions, one answered and one handed over', () => {
    expect(policyQuestions.map((item) => item.id)).toEqual(['unopened', 'opened']);
    expect(policyAnswers.unopened.outcome).toBe('supported');
    expect(policyAnswers.opened.outcome).toBe('handover');
  });

  it('grounds the supported answer in §2 and its 14-day window', () => {
    expect(clause?.ref).toBe('§2');
    expect(clause?.text).toBe('Unopened items may be returned within 14 days of delivery.');
    expect(policyQuestions[0]?.text).toMatch(/ten days after delivery/);
    expect(policyAnswers.unopened.answer).toMatch(/within 14 days of delivery/);
    expect(policyAnswers.unopened.source).toBe('Source: Returns §2');
  });

  it('does not answer the opened case and hands it to a person', () => {
    expect(policyAnswers.opened).not.toHaveProperty('source');
    expect(policyAnswers.opened.answer).toBe('This clause only covers unopened items.');
    expect(policyAnswers.opened.handoverAction).toBe('Hand over to a person');
    expect(policyAnswers.opened.handoverNote).toMatch(/nothing is sent/);
  });

  it('never mentions a different returns window anywhere in the example', () => {
    const text = JSON.stringify({ policyQuestions, policyClauses, policyAnswers });
    expect(text).not.toMatch(/30[- ]day|30 days|thirty/i);
  });
});

describe('scripted route examples keep their meaning', () => {
  it('call routing: three calls, one automatic and two passed to people', () => {
    expect(summary(scenarios('inbound-call-routing'))).toEqual([
      ['charged-twice', 'automated', 'Billing team'],
      ['unclear', 'person', 'General enquiries, answered by a person'],
      ['bereavement', 'person', 'Specialist support team'],
    ]);
  });

  it('approval routing: three requests, the over-limit one routed for two approvals', () => {
    expect(summary(scenarios('approval-workflow-assistant'))).toEqual([
      ['standard', 'automated', 'Line manager'],
      ['over-limit', 'automated', 'Line manager, then finance'],
      ['new-supplier', 'person', 'Procurement review'],
    ]);
  });

  it('only the policy, call routing and approval solutions carry an interactive example', () => {
    expect(
      solutionRecords
        .filter((item) => item.demo)
        .map((item) => [item.slug, item.demo?.kind])
        .sort(),
    ).toEqual([
      ['approval-workflow-assistant', 'route'],
      ['inbound-call-routing', 'route'],
      ['policy-answer-assistant', 'answer-trace'],
    ]);
  });
});

describe('solution detail content (guide template)', () => {
  it('gives every solution 4 to 8 key capabilities, a workflow, safeguards and demo asks', () => {
    for (const item of solutionRecords) {
      expect(item.features.length, item.slug).toBeGreaterThanOrEqual(4);
      expect(item.features.length, item.slug).toBeLessThanOrEqual(8);
      expect(item.workflow.length, item.slug).toBeGreaterThanOrEqual(3);
      expect(item.handover.length, item.slug).toBeGreaterThan(0);
      expect(item.limits.length, item.slug).toBeGreaterThan(0);
      expect(item.buildingBlocks.length, item.slug).toBeGreaterThan(0);
      expect(item.demoAsks.length, item.slug).toBeGreaterThan(0);
    }
  });
});
