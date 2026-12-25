import { useScrollReveal } from '../hooks/useScrollReveal';

export function RevealSection({ id, className = '', children }) {
  const [ref, isVisible] = useScrollReveal({ threshold: 0.08 });
  return (
    <section
      id={id}
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
    >
      {children}
    </section>
  );
}
