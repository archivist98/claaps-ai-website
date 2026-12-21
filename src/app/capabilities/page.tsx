import { CapabilitySection } from '@/components/home/CapabilitySection';
import type { Metadata } from 'next';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'AI capabilities',
  description:
    'Seven AI capability families explained in plain language: what each is, where it fits, how CLAAPS builds it and what to plan for.',
  path: '/capabilities/',
});

export default function CapabilitiesPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Capabilities' }]}
        title="AI capabilities"
        lead="Choose a capability to try an example and see how it works."
      />
      <CapabilitySection directory />
      <FinalCta />
    </>
  );
}
