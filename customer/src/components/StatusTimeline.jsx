import { Check } from 'lucide-react';
import './StatusTimeline.css';

const STEPS = [
  'Order Placed',
  'Preparing in Kitchen',
  'Ready for Delivery',
  'Delivered',
];

function StatusTimeline({ currentStatus, timestamps = {} }) {
  const activeIndex = Math.max(
    0,
    STEPS.findIndex((step) => step === currentStatus)
  );

  return (
    <ol className="status-timeline">
      {STEPS.map((step, index) => {
        const isDone = index <= activeIndex;
        const isCurrent = index === activeIndex;
        return (
          <li
            key={step}
            className={`timeline-step ${isDone ? 'timeline-step--done' : ''} ${
              isCurrent ? 'timeline-step--current' : ''
            }`}
          >
            <div className="timeline-step__marker">
              <span className="timeline-step__dot">
                {isDone && <Check size={14} strokeWidth={3} />}
              </span>
              {index < STEPS.length - 1 && (
                <span
                  className={`timeline-step__line ${
                    index < activeIndex ? 'timeline-step__line--done' : ''
                  }`}
                />
              )}
            </div>
            <div className="timeline-step__content">
              <div className="timeline-step__label">{step}</div>
              {timestamps[step] && (
                <div className="timeline-step__time">{timestamps[step]}</div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default StatusTimeline;
