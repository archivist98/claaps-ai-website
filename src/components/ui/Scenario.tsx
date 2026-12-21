'use client';
import { useId, useState } from 'react';
import { Icon } from './Icon';
import type { ScenarioSpec } from '@/content/scenarios';

export function Scenario({ example }: { example: ScenarioSpec }) {
  const name = useId();
  const [index, setIndex] = useState(0);

  return (
    <div className="scenario">
      <p className="flex items-center gap-2 text-caption font-semibold text-ink-muted">
        <Icon name={example.icon} size={19} /> Illustrative example · Fictional data
      </p>
      <fieldset className="mt-2 min-w-0">
        <legend className="font-display text-body font-semibold">{example.prompt}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {example.choices.map(([label], i) => (
            <label key={label}>
              <input
                className="sr-only"
                name={name}
                type="radio"
                value={i}
                checked={i === index}
                onChange={() => setIndex(i)}
              />
              <Icon
                name="check"
                size={16}
                className={i === index ? 'shrink-0' : 'invisible shrink-0'}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="scenario-result" aria-live="polite" aria-atomic="true">
        {/* Stack alternatives in one grid cell to reserve the exact tallest response at any width. */}
        {example.choices.map(([label, result, description], i) => (
          <div
            key={label}
            aria-hidden={i !== index}
            className="col-start-1 row-start-1 aria-hidden:invisible"
          >
            <strong className="block font-display text-body">{result}</strong>
            <p className="mt-1 text-small">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
