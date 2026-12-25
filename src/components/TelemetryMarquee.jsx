import { telemetryTicker } from '../data/sahanData';

export function TelemetryMarquee() {
  return (
    <div className="telemetry-marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...telemetryTicker, ...telemetryTicker].map((item, idx) => (
          <span key={`${item}-${idx}`} className="marquee-item">
            <span className="marquee-dot" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
