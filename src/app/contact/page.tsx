import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EnquiryForm, EnquiryFromUrl } from '@/components/contact/EnquiryForm';
import { PageIntro } from '@/components/layout/PageIntro';
import { Container } from '@/components/ui/Container';
import { publicSolutions } from '@/content/registry';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Request a demo or ask a question',
  description:
    'Request a demo of a CLAAPS AI solution or ask our team a question about your own task.',
  path: '/contact/',
});

const tips = [
  'The task you have in mind and who does it today.',
  'The documents, calls or systems involved.',
  'What a better result would look like for your team.',
];

export default function ContactPage() {
  // Interest choices come from public records only.
  const solutions = publicSolutions.map(({ slug, name }) => ({ slug, name }));

  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
        title="Request a demo or ask a question"
        lead="Prepare a local preview. You can change the selected solution and the type of enquiry."
      />
      <Container className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
        <div className="lg:col-span-7">
          <Suspense fallback={<EnquiryForm solutions={solutions} />}>
            <EnquiryFromUrl solutions={solutions} />
          </Suspense>
        </div>
        <aside aria-labelledby="tips-title" className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="tips-title" className="text-h4 tracking-[-0.015em]">
              Helpful to include
            </h2>
            <ul className="mt-4 grid gap-3">
              {tips.map((tip) => (
                <li key={tip} className="flex gap-3 text-small text-ink">
                  <span
                    aria-hidden
                    className="mt-[0.5em] size-2 shrink-0 rounded-full bg-red-600"
                  />
                  {tip}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-line pt-6 text-small text-ink-muted">
              Please don’t include personal details about customers or staff, passwords or
              confidential documents in your message.
            </p>
          </div>
        </aside>
      </Container>
    </>
  );
}
