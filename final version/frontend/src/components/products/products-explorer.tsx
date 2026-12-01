import { Link } from '@/lib/i18n/navigation';
import { ProductCard, type ProductCardProps } from './product-card';
import { ProductsCategorySelect } from './products-category-select';

export type ExplorerCard = ProductCardProps;

/** A category option. slug='all' is never passed; "all" is built in. */
export interface ExplorerCategory {
  slug: string;
  label: string;
}

interface ProductsExplorerProps {
  /** Cards already filtered by category on the server. */
  cards: ExplorerCard[];
  categories: ExplorerCategory[];
  activeCategory: string | null;
  labels: {
    all: string;
    category: string;
    empty: string;
  };
}

/**
 * ProductsExplorer — URL-driven category filter (?category=).
 * Desktop shows category tabs (plain links, work without JS); mobile uses a
 * compact select. "All products" removes the parameter.
 */
export function ProductsExplorer({
  cards,
  categories,
  activeCategory,
  labels,
}: ProductsExplorerProps) {
  const chips: Array<{ slug: string | null; label: string }> = [
    { slug: null, label: labels.all },
    ...categories,
  ];

  return (
    <div>
      <div className="mb-8 border-b border-slate-200 pb-6">
        <ProductsCategorySelect
          key={activeCategory ?? ''}
          activeCategory={activeCategory}
          categories={categories}
          allLabel={labels.all}
          label={labels.category}
        />

        <nav aria-label={labels.category} className="hidden flex-wrap gap-2 md:flex">
          {chips.map((chip) => {
            const isActive = activeCategory === chip.slug;
            return (
              <Link
                key={chip.slug ?? 'all'}
                href={chip.slug ? `/products?category=${chip.slug}` : '/products'}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'rounded-2xl bg-[#164E53] px-4 py-2 text-sm font-bold text-white transition-colors'
                    : 'rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-teal-500/50 hover:text-[#164E53]'
                }
              >
                {chip.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-base font-bold text-slate-700">{labels.empty}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((product) => (
            <ProductCard key={product.slug} {...product} />
          ))}
        </div>
      )}
    </div>
  );
}