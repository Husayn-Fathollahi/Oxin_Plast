'use client';

import { useState } from 'react';
import { useRouter } from '@/lib/i18n/navigation';

interface ProductsCategorySelectProps {
  activeCategory: string | null;
  categories: Array<{ slug: string; label: string }>;
  allLabel: string;
  label: string;
}

/**
 * Mobile category picker. The URL (?category=) stays the single source of
 * state; the parent remounts this via `key` whenever the URL changes.
 */
export function ProductsCategorySelect({
  activeCategory,
  categories,
  allLabel,
  label,
}: ProductsCategorySelectProps) {
  const router = useRouter();
  const [value, setValue] = useState(activeCategory ?? '');

  return (
    <div className="md:hidden">
      <label htmlFor="products-category" className="mb-1.5 block text-xs font-bold text-slate-600">
        {label}
      </label>
      <select
        id="products-category"
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          setValue(next);
          router.push(next ? `/products?category=${next}` : '/products', { scroll: false });
        }}
        className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
      >
        <option value="">{allLabel}</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.label}
          </option>
        ))}
      </select>
    </div>
  );
}
