import { Link } from 'react-router-dom';

export function EmptyState({ icon: Icon, title, description, ctaLabel, ctaTo, onAction }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '4.5rem 1.5rem',
        backgroundColor: 'var(--color-bg-soft)',
        border: '1px solid var(--color-border)',
      }}
    >
      {Icon && (
        <Icon
          size={40}
          strokeWidth={1.2}
          style={{ margin: '0 auto 1.15rem', color: 'var(--color-ink-muted)' }}
        />
      )}
      <h2 className="font-serif" style={{ fontSize: '1.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>
        {title}
      </h2>
      <p style={{ color: 'var(--color-ink-secondary)', maxWidth: '420px', margin: '0 auto 1.75rem', fontSize: '0.92rem' }}>
        {description}
      </p>
      {ctaTo && (
        <Link to={ctaTo} className="btn btn-primary">
          {ctaLabel}
        </Link>
      )}
      {onAction && (
        <button type="button" onClick={onAction} className="btn btn-primary">
          {ctaLabel}
        </button>
      )}
    </div>
  );
}
