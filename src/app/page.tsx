import type { Metadata } from 'next';
import { CapabilitySection } from '@/components/home/CapabilitySection';
import { DeliveryLine } from '@/components/home/DeliveryLine';
import { FeaturedSolutions } from '@/components/home/FeaturedSolutions';
import { FeaturedWork } from '@/components/home/FeaturedWork';
import { FinalCta } from '@/components/home/FinalCta';
import { Hero } from '@/components/home/Hero';
import { TechnologyGroups } from '@/components/home/TechnologyGroups';
import { TrustStrip } from '@/components/home/TrustStrip';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Practical AI for business workflows',
    description:
      'CLAAPS designs, builds and integrates practical AI: assistants that answer from your documents, voice agents, workflow automation and forecasting, with people in charge of the decisions that matter.',
    path: '/',
  }),
  title: { absolute: 'CLAAPS AI | Practical AI for business workflows' },
};

/** The ten homepage areas of the company guide, with discovery first (header and footer come from the layout). */
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <CapabilitySection />
      <FeaturedSolutions />
      <DeliveryLine />
      <FeaturedWork />
      <TechnologyGroups />
      <FinalCta />
    </>
  );
}
