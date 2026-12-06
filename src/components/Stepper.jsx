import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const STEPS = ['Connect', 'Review', 'Polish', 'Publish'];
const STEP_PATHS = ['/connect', '/review', '/polish', '/publish'];

export default function Stepper({ current }) {
  return (
    <ol className="stepper">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? 'done' : n === current ? 'active' : '';
        return (
          <li key={label} className={`step ${state}`}>
            <Link className="step-link" to={STEP_PATHS[i]} aria-current={n === current ? 'step' : undefined}>
              <span className="step-dot">{state === 'done' ? <Check size={13} /> : n}</span>
              {label}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
