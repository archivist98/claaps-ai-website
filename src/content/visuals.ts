import { VISUAL_WIDTHS, type VisualAsset, type VisualId } from '@/types/visual';

/**
 * Every raster visual on the site, with what it shows. The image register in
 * provenance/STOCK_IMAGE_REGISTER.md records origin, licence status and use.
 */
export const visuals: Record<VisualId, VisualAsset> = {
  'capability-voice-ai': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/black-microphone-164929/',
    alt: 'Stock photograph: A silver mesh microphone on a stand against warm wooden panels.',
  },
  'capability-chatbots': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source:
      'https://www.pexels.com/photo/person-holding-android-smartphone-with-black-screen-301718/',
    alt: 'Stock photograph: A hand holding a smartphone with a blank screen against a dark background.',
  },
  'capability-generative-ai': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/macro-photo-of-color-pencil-tips-35798/',
    alt: 'Stock photograph: Red, green and blue pencil tips leaving traces of colour on white paper.',
  },
  'capability-knowledge-search': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/brown-handle-magnifying-glass-268460/',
    alt: 'Stock photograph: A magnifying glass over a stack of colour-coded index cards.',
  },
  'capability-automation': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/grayscale-photo-of-gears-221028/',
    alt: 'Stock photograph: Metal gears and a numbered dial from a precision mechanism.',
  },
  'capability-predictive-analytics': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/numbers-on-monitor-534216/',
    alt: 'Stock photograph: Rows of red and green numbers on an electronic market board.',
  },
  'capability-custom-ai': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/blue-ethernet-cable-415043/',
    alt: 'Stock photograph: Close-up of a blue network cable and its transparent connector.',
  },
  'stock-policy-answer-assistant': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/closeup-photography-of-book-pages-261866/',
    alt: 'Stock photograph: A close view of the layered page edges of a thick open book.',
  },
  'stock-inbound-call-routing': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/green-black-telephone-207602/',
    alt: 'Stock photograph: A green desk telephone with a coiled cord and a black number pad.',
  },
  'stock-approval-workflow-assistant': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/business-college-composition-desk-419635/',
    alt: 'Stock photograph: Two sharpened pencils beside a closed grey notebook on a wooden desk.',
  },
  'stock-document-intake-review': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/two-red-paper-organizers-265024/',
    alt: 'Stock photograph: Two red ring binders with blank spine labels standing on a shelf.',
  },
  'stock-candidate-shortlisting-support': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/black-2-drawer-of-dresser-close-up-photography-159495/',
    alt: 'Stock photograph: Two dark filing drawers with empty brass label holders.',
  },
  'stock-demand-forecasting': {
    width: 1600,
    height: 900,
    origin: 'stock-photo',
    source: 'https://www.pexels.com/photo/multi-colored-folders-piled-up-159519/',
    alt: 'Stock photograph: Stacks of coloured paper arranged by shade on storage shelves.',
  },
  'solution-policy-answer': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: the question “Can I return an unopened item ten days after delivery?” answered “Yes. Unopened items qualify within 14 days of delivery.”, citing Returns §2, which is highlighted in the handbook.',
  },
  'solution-call-routing': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: three calls and where each went. A duplicate charge went to the Billing team automatically; an unclear reason and a bereavement were passed to people.',
  },
  'solution-approval-routing': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: a request for an annual design-tool subscription above the line manager’s limit, routed to the line manager and then finance. It is routed for approval, not approved.',
  },
  'solution-document-intake': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: an invoice beside three extracted fields. Supplier and invoice date are confirmed; the purchase order number is marked for a person to review.',
  },
  'solution-candidate-criteria': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: one application checked against four role criteria. Three are met, each with a quoted line from the application; one is a gap for the recruiter to judge.',
  },
  'solution-demand-forecast': {
    width: 1600,
    height: 1000,
    origin: 'rendered-example',
    alt: 'Example screen: weekly orders for one site. The recorded history continues as a forecast line inside a shaded band of likely values.',
  },
};

export function visualPath(id: VisualId, width: number): string {
  return `/images/visuals/${id}-${width}.webp`;
}

export function visualSrcSet(id: VisualId): string {
  return VISUAL_WIDTHS.map((width) => `${visualPath(id, width)} ${width}w`).join(', ');
}

/** A short visible note on what kind of image this is. */
export function visualNote(id: VisualId): string {
  return visuals[id].origin === 'stock-photo'
    ? 'Illustrative stock photograph'
    : 'Illustrative example screen with fictional data, not a client system';
}
