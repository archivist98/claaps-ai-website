import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { capabilities } from '@/content/capabilities';
import { solutionRecords } from '@/content/solutions';
import { visualPath, visualSrcSet, visuals } from '@/content/visuals';
import { VISUAL_IDS, VISUAL_WIDTHS } from '@/types/visual';
import photos from '../../provenance/photos.json';

const publicDir = fileURLToPath(new URL('../../public', import.meta.url));

describe('image register', () => {
  it('describes every image id, and only those', () => {
    expect(Object.keys(visuals).sort()).toEqual([...VISUAL_IDS].sort());
  });

  it('gives every image a specific text alternative', () => {
    for (const id of VISUAL_IDS) {
      const { alt } = visuals[id];
      expect(alt.length, id).toBeGreaterThan(60);
      expect(alt, id).toMatch(
        !id.startsWith('solution-') ? /^Stock photograph: / : /^Example screen: /,
      );
    }
  });

  it('has every width of every image on disk, as a non-empty WebP file', () => {
    for (const id of VISUAL_IDS) {
      for (const width of VISUAL_WIDTHS) {
        const file = `${publicDir}${visualPath(id, width)}`;
        expect(existsSync(file), file).toBe(true);
        expect(statSync(file).size, file).toBeGreaterThan(2_000);
      }
      expect(visualSrcSet(id).split(', ')).toHaveLength(VISUAL_WIDTHS.length);
    }
  });

  it('maps the seven cleared sources in capability order', () => {
    const ids = ['164929', '301718', '35798', '268460', '221028', '534216', '415043'];
    expect(capabilities).toHaveLength(ids.length);
    capabilities.forEach(({ image }, i) => {
      expect(visuals[image]).toMatchObject({ origin: 'stock-photo', width: 1600, height: 900 });
      expect(visuals[image].source).toMatch(new RegExp('-' + ids[i] + '/$'));
    });
  });
  it('maps every solution card to its cleared photograph', () => {
    const expected = {
      'stock-policy-answer-assistant': 261866,
      'stock-inbound-call-routing': 207602,
      'stock-approval-workflow-assistant': 419635,
      'stock-document-intake-review': 265024,
      'stock-candidate-shortlisting-support': 159495,
      'stock-demand-forecasting': 159519,
    };
    for (const [key, id] of Object.entries(expected)) {
      expect(visuals[key as keyof typeof visuals].source).toMatch(new RegExp('-' + id + '/$'));
    }
  });
  it('ties the photo register to all thirteen card sources and their license', () => {
    const stock = VISUAL_IDS.filter((id) => visuals[id].origin === 'stock-photo');
    expect(stock).toHaveLength(13);
    expect(photos.map((p) => p.id).sort()).toEqual(stock.sort());
    for (const id of stock) {
      expect(photos.find((p) => p.id === id)).toMatchObject({
        source: visuals[id].source,
        creator: expect.stringMatching(/\S/),
        license: 'CC0-1.0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      });
    }
  });
});

describe('image assignment', () => {
  const capabilityImages = capabilities.map((capability) => capability.image);
  const solutionImages = solutionRecords.map((record) => record.visual.image);

  it('gives each capability its own image', () => {
    expect(new Set(capabilityImages).size).toBe(capabilities.length);
    for (const capability of capabilities)
      expect(capability.image).toBe(`capability-${capability.id}`);
  });

  it('gives each solution its own product screen, never a capability image', () => {
    expect(new Set(solutionImages).size).toBe(solutionRecords.length);
    for (const image of solutionImages) {
      expect(image).toMatch(/^solution-/);
      expect(visuals[image].origin).toBe('rendered-example');
      expect(capabilityImages).not.toContain(image);
    }
  });
});
