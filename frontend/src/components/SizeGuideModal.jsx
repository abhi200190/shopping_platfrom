import { X } from 'lucide-react';
import { SIZE_GUIDE_DATA } from '../data/categories';

export function SizeGuideModal({ isOpen, onClose, category = '' }) {
  if (!isOpen) return null;
  const isFootwear = category.toLowerCase().includes('shoe');
  const rows = isFootwear ? SIZE_GUIDE_DATA.shoes : SIZE_GUIDE_DATA.apparel;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Size Guide"
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">Atelier Fit Standard</span>
            <h2 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 500 }}>
              {isFootwear ? 'Footwear Size Guide' : 'Garment Size Guide'}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close size guide">
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--color-ink-secondary)', marginBottom: '1.25rem' }}>
          Measurements reflect body dimensions. For our signature relaxed silhouettes, choose your
          normal size; size down for a closer tailored profile.
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Size</th>
                <th>{isFootwear ? 'Foot Length' : 'Chest'}</th>
                <th>{isFootwear ? 'Width' : 'Waist'}</th>
                <th>{isFootwear ? 'US Equivalent' : 'Hip'}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.size}>
                  <td style={{ fontWeight: 600 }}>{row.size}</td>
                  <td>{row.chest}</td>
                  <td>{row.waist}</td>
                  <td>{row.hip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
