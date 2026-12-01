'use client';

import { PRODUCT_FAMILIES, PRODUCT_FAMILY_ADMIN_LABELS } from '@/constants/product-categories';

interface ProductCategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
  /** Legacy records without a category may stay uncategorised on edit. */
  allowEmpty?: boolean;
}

export function ProductCategorySelect({ value, onChange, error, disabled, className, allowEmpty = false }: ProductCategorySelectProps) {
  return (
    <div>
      <label htmlFor="categoryFamily" className="block text-sm font-medium text-gray-700 mb-1">
        دستهٔ محصول / Category {!allowEmpty && <span className="text-red-500">*</span>}
      </label>
      <select
        id="categoryFamily"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={!allowEmpty}
        aria-invalid={error ? true : undefined}
        className={className}
      >
        {allowEmpty ? (
          <option value="">— بدون دسته / No category —</option>
        ) : (
          <option value="" disabled>
            — یک دسته انتخاب کنید / Choose a category —
          </option>
        )}
        {PRODUCT_FAMILIES.map((slug) => (
          <option key={slug} value={slug}>
            {PRODUCT_FAMILY_ADMIN_LABELS[slug].fa} / {PRODUCT_FAMILY_ADMIN_LABELS[slug].en}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
