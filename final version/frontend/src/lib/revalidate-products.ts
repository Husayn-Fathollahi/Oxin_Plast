import { revalidatePath } from 'next/cache';

export function revalidateProducts() {
  revalidatePath('/[locale]/products', 'layout');
  revalidatePath('/[locale]', 'page');
  revalidatePath('/sitemap.xml');
}
