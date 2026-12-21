'use client';
import Link from 'next/link';
import { openDialog } from '@/components/ui/dialog';
import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { KindBadge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { VisualImage } from '@/components/ui/VisualImage';
import { Scenario } from '@/components/ui/Scenario';
import { ButtonLink } from '@/components/ui/Button';
import { solutionScenarios } from '@/content/scenarios';
import { visuals } from '@/content/visuals';
import { cn } from '@/lib/cn';
import type { SolutionSummary } from '@/types/solution';
import type { VisualId } from '@/types/visual';

const Selection = createContext<{ current: string; select: (slug: string) => void } | null>(null);
export function SolutionGroup({ children }: { children: ReactNode }) {
  const [current, select] = useState('');
  return <Selection.Provider value={{ current, select }}>{children}</Selection.Provider>;
}

interface SolutionCardProps {
  solution: SolutionSummary;
  headingLevel?: 'h2' | 'h3';
  sizes?: string;
  className?: string;
}

export function SolutionCard({
  solution,
  headingLevel: Heading = 'h3',
  sizes = '(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw',
  className,
}: SolutionCardProps) {
  const { name, slug } = solution;
  const group = useContext(Selection);
  const selected = group?.current === slug;
  const titleId = useId();
  const modal = useRef<HTMLDialogElement>(null);
  const example = solutionScenarios[slug];
  const photo = ('stock-' + slug) as VisualId;
  const href = '/ai-solutions/' + slug + '/';
  const colors = example
    ? ({ '--local': example.accent, '--night': example.darkAccent } as CSSProperties)
    : undefined;
  return (
    <>
      <article
        style={colors}
        data-selected={selected}
        className={cn(
          'discovery solution-tile relative flex h-full flex-col rounded-lg border border-line bg-surface',
          className,
        )}
      >
        <VisualImage
          id={Object.hasOwn(visuals, photo) ? photo : solution.visual.image}
          sizes={sizes}
          className="rounded-t-lg"
        />
        {selected && (
          <span className="chosen" aria-hidden>
            <Icon name="check" size={18} />
          </span>
        )}
        <div className="flex flex-1 flex-col px-4 pt-4 pb-2">
          <Heading className="text-h4">{name}</Heading>
          <p className="mt-2 mb-4 text-small text-ink-muted">{solution.summary}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 border-t border-line pt-1 text-small font-semibold text-steel-900">
            {example ? (
              <button
                type="button"
                className="try-example min-h-11 cursor-pointer after:absolute after:inset-0 hover:underline"
                aria-haspopup="dialog"
                aria-pressed={selected}
                aria-label={'Try example: ' + name}
                onClick={() => {
                  group?.select(slug);
                  openDialog(modal.current);
                }}
              >
                Try example
              </button>
            ) : (
              <KindBadge kind={solution.kind} />
            )}
            <Link
              href={href}
              aria-label={'Explore solution: ' + name}
              className={cn(
                'flex min-h-11 items-center gap-1 hover:underline',
                example ? 'relative' : 'after:absolute after:inset-0',
              )}
            >
              Explore solution <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </article>
      {example && (
        <dialog
          ref={modal}
          style={colors}
          aria-labelledby={titleId}
          className="preview-dialog"
          onClick={(event) => {
            if (event.target === event.currentTarget) modal.current?.close();
          }}
        >
          <div className="p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 id={titleId} className="text-h3">
                {name}
              </h2>
              <button
                type="button"
                className="-mt-2 -mr-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-steel-50"
                aria-label="Close example"
                onClick={() => modal.current?.close()}
              >
                <Icon name="close" size={22} />
              </button>
            </div>
            <Scenario example={example} />
            <div className="mt-4 flex flex-wrap items-center gap-3 max-sm:[&>a]:w-full">
              <ButtonLink href={href + '#example'} icon="arrow-right">
                View full solution
              </ButtonLink>
              <ButtonLink variant="secondary" href={'/contact/?intent=demo&solution=' + slug}>
                Request a Demo
              </ButtonLink>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
