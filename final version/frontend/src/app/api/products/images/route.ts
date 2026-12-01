import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidateProducts } from '@/lib/revalidate-products';

// POST /api/products/images
// Body: { productId: string; urls: string[]; startSortOrder?: number }
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { productId, urls, startSortOrder } = body as {
    productId?: string;
    urls?: unknown;
    startSortOrder?: unknown;
  };

  if (!productId || typeof productId !== 'string') {
    return NextResponse.json({ error: 'productId is required' }, { status: 400 });
  }

  if (!Array.isArray(urls) || urls.length === 0) {
    return NextResponse.json({ error: 'urls must be a non-empty array' }, { status: 400 });
  }

  const validUrls = urls.filter((u): u is string => typeof u === 'string' && u.trim() !== '');
  if (validUrls.length === 0) {
    return NextResponse.json({ error: 'No valid URLs provided' }, { status: 400 });
  }

  try {
    // Append after the current gallery and keep a single primary image.
    const [last, primaryCount] = await Promise.all([
      prisma.productImage.findFirst({
        where: { productId },
        orderBy: { sortOrder: 'desc' },
        select: { sortOrder: true },
      }),
      prisma.productImage.count({ where: { productId, isPrimary: true } }),
    ]);
    const requestedStart =
      typeof startSortOrder === 'number' && Number.isInteger(startSortOrder) && startSortOrder >= 0
        ? startSortOrder
        : 0;
    const base = Math.max(requestedStart, last ? last.sortOrder + 1 : 0);

    const images = await prisma.$transaction(
      validUrls.map((url, index) =>
        prisma.productImage.create({
          data: {
            productId,
            url,
            sortOrder: base + index,
            isPrimary: primaryCount === 0 && index === 0,
          },
        })
      )
    );

    revalidateProducts();
    return NextResponse.json({ success: true, data: images }, { status: 201 });
  } catch (err) {
    console.error('Failed to save product images:', err);
    return NextResponse.json({ error: 'Failed to save product images' }, { status: 500 });
  }
}
