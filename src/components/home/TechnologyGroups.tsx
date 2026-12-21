import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { technologyGroups } from '@/content/technology';

export function TechnologyGroups() {
  return (
    <section aria-labelledby="technology-title" className="border-t border-line py-10 lg:py-14">
      <Container>
        <SectionHeader
          id="technology-title"
          eyebrow="Technology"
          title="Technology we work with"
          lead="We choose tools to fit your infrastructure and data requirements. These categories imply no vendor partnerships."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technologyGroups.map((group) => (
            <li key={group.name} data-rise className="rounded-xl border border-line bg-surface p-5">
              <h3 className="text-h4 tracking-[-0.015em]">{group.name}</h3>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-steel-900 pl-2 pr-3 text-small text-ink-muted"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
