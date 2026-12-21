import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { contactHref, demoHref } from '@/content/site';

interface FinalCtaProps {
  title?: string;
  body?: string;
}

export function FinalCta({
  title = 'Bring us a task your team does every day',
  body = 'We’ll show how AI could handle it, what it would need from your team and where people stay in charge.',
}: FinalCtaProps) {
  return (
    <section aria-labelledby="final-cta-title" className="pt-4 pb-14 lg:pt-6 lg:pb-20">
      <Container>
        <div className="rounded-xl bg-steel-950 px-6 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-16 lg:py-14">
          <div className="max-w-[38rem]">
            <h2 id="final-cta-title" className="text-h2 text-on-dark">
              {title}
            </h2>
            <p className="mt-4 text-lead text-on-dark-muted">{body}</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <ButtonLink href={demoHref} variant="on-dark" size="lg" icon="arrow-right">
              Request a Demo
            </ButtonLink>
            <ButtonLink href={contactHref} variant="on-dark-outline" size="lg">
              Talk to Our Team
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
