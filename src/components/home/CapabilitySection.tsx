import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { capabilities } from '@/content/capabilities';
import { getSolutionsForCapability } from '@/content/registry';
import { CapabilityExplorer, type ExplorerCapability } from './CapabilityExplorer';

export function CapabilitySection({ directory = false }: { directory?: boolean }) {
  const items: ExplorerCapability[] = capabilities.map((capability) => ({
    id: capability.id,
    name: capability.name,
    short: capability.short,
    label: capability.label,
    accent: capability.accent,
    tint: capability.tint,
    outcome: capability.outcome,
    summary: capability.summary,
    image: capability.image,
    darkAccent: capability.darkAccent,
    goodFit: capability.goodFit.slice(0, 2),
    solutions: getSolutionsForCapability(capability.id).map(({ slug, name }) => ({ slug, name })),
  }));

  return (
    <section
      aria-labelledby={directory ? undefined : 'capabilities-title'}
      aria-label={directory ? 'Explore capabilities' : undefined}
      className="border-b border-line bg-surface py-7 lg:py-8"
    >
      <Container>
        {!directory && <SectionHeader id="capabilities-title" title="Explore AI capabilities" />}
        <div className={directory ? '' : 'mt-5'}>
          <CapabilityExplorer items={items} />
        </div>
        <p className="mt-3 text-caption text-ink-muted">
          Stock photographs illustrate each capability.
        </p>
      </Container>
    </section>
  );
}
