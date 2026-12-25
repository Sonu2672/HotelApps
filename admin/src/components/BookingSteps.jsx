import { Check } from 'lucide-react';
import './BookingSteps.css';

const STEPS = [
  { number: 1, label: 'Guest Info' },
  { number: 2, label: 'Stay & Payment' },
  { number: 3, label: 'Summary' },
  { number: 4, label: 'QR Code' },
];

function BookingSteps({ currentStep }) {
  return (
    <ol className="booking-steps" aria-label="Booking progress">
      {STEPS.map((step) => {
        const done = step.number < currentStep;
        const active = step.number === currentStep;
        return (
          <li
            key={step.number}
            className={`booking-step ${done ? 'booking-step--done' : ''} ${
              active ? 'booking-step--active' : ''
            }`}
          >
            <span className="booking-step__circle">
              {done ? <Check size={14} strokeWidth={3} /> : step.number}
            </span>
            <span className="booking-step__label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default BookingSteps;
