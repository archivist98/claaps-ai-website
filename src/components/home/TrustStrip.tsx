import { Container } from '@/components/ui/Container';
import { Icon, type IconName } from '@/components/ui/Icon';

const principles: [IconName, string][] = [
  ['document', 'Answers linked to sources'],
  ['person', 'Human review for exceptions'],
  ['layers', 'Integration with your systems'],
];
export function TrustStrip() {
  return (
    <section aria-label="How we build" className="bg-steel-900 text-on-action">
      <Container className="grid gap-3 py-5 md:grid-cols-3 md:gap-5">
        {principles.map(([icon, title]) => (
          <div
            key={icon}
            className="flex items-center gap-3 font-medium text-small lg:text-body md:justify-center md:not-first:border-l md:border-on-dark-muted/40 md:pl-4"
          >
            <Icon name={icon} size={23} className="shrink-0" />
            {title}
          </div>
        ))}
      </Container>
    </section>
  );
}
