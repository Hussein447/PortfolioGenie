import { Check } from 'lucide-react';

const STEPS = ['Connect', 'Review', 'Polish', 'Publish'];

export default function Stepper({ current }) {
  return (
    <ol className="stepper">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'active' : '';
        return (
          <li key={label} className={`step ${state}`}>
            <span className="step-dot">{state === 'done' ? <Check size={13} /> : n}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
