import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const PROMO_MESSAGES = [
  'Complimentary Express Delivery on orders above $150 · Use code LUXE10 for 10% off',
  'Autumn / Winter Atelier Collection is live — Discover tailored outerwear & silk drapes',
  'First order privilege: Enjoy 15% off with code WELCOME15 at checkout',
];

export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % PROMO_MESSAGES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="announcement-bar" role="region" aria-label="Promotions">
      <span>{PROMO_MESSAGES[index]}</span>
      <button
        type="button"
        className="announcement-close"
        onClick={() => setVisible(false)}
        aria-label="Close announcement banner"
      >
        <X size={14} />
      </button>
    </div>
  );
}
