import React from 'react';
import { Armchair, Droplets, Wrench, Zap } from 'lucide-react';

export function CategoryIcon({ category, size = 18 }) {
  const key = (category || '').toLowerCase();
  if (key === 'plumbing') return <Droplets size={size} />;
  if (key === 'electrical') return <Zap size={size} />;
  if (key === 'furniture') return <Armchair size={size} />;
  return <Wrench size={size} />;
}

export function categoryLabel(category) {
  const key = (category || '').toLowerCase();
  if (key === 'plumbing') return 'Plumbing';
  if (key === 'electrical') return 'Electrical';
  if (key === 'furniture') return 'Furniture';
  return category || 'General';
}
