// import { NextResponse } from 'next/server';
// import { z } from 'zod';
// import { prisma } from '@/lib/prisma';

// // ── Validation schema (all fields optional for PATCH) ─────────────────────────
// const PatchProductSchema = z.object({
//   name: z.string().trim().min(2, 'Name must be at least 2 characters').max(255).optional(),
//   nameEn: z.string().trim().max(255).optional().or(z.literal('')),
//   nameAr: z.string().trim().max(255).optional().or(z.literal('')),
//   slug: z
//     .string()
//     .trim()
//     .min(2)
//     .max(255)
//     .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase-hyphenated')
//     .optional(),
//   excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters').max(500).optional(),
//   excerptEn: z.string().trim().max(500).optional().or(z.literal('')),
//   excerptAr: z.string().trim().max(500).optional().or(z.literal('')),
//   description: z.string().trim().min(20, 'Description must be at least 20 characters').optional(),
//   descriptionEn: z.string().trim().optional().or(z.literal('')),
//   descriptionAr: z.string().trim().optional().or(z.literal('')),
//   image: z.string().trim().url('Image must be a valid URL').optional().or(z.literal('')),
//   published: z.boolean().optional(),
//   isFeatured: z.boolean().optional(),
//   specifications: z.record(z.string(), z.string()).nullable().optional(),
// });

// // ── GET /api/products/[id] ────────────────────────────────────────────────────
// export async function GET(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;
//   const product = await prisma.product.findUnique({
//     where: { id },
//     include: { images: { orderBy: { sortOrder: 'asc' } } },
//   });
//   if (!product) {
//     return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
//   }
//   return NextResponse.json({ success: true, data: product });
// }

// // ── PATCH /api/products/[id] ──────────────────────────────────────────────────
// export async function PATCH(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;

//   // Ensure product exists
//   const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
//   if (!existing) {
//     return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
//   }

//   let rawBody: unknown;
//   try {
//     rawBody = await request.json();
//   } catch {
//     return NextResponse.json(
//       { success: false, errors: { server: 'Invalid request body' } },
//       { status: 400 },
//     );
//   }

//   const parsed = PatchProductSchema.safeParse(rawBody);
//   if (!parsed.success) {
//     const errors: Record<string, string> = {};
//     for (const issue of parsed.error.issues) {
//       const field = String(issue.path[0] ?? 'server');
//       if (!errors[field]) errors[field] = issue.message;
//     }
//     return NextResponse.json({ success: false, errors }, { status: 400 });
//   }

//   const { image, nameEn, nameAr, excerptEn, excerptAr, descriptionEn, descriptionAr, specifications, ...rest } = parsed.data;

//   // Build update payload — only include fields that were sent
//   const data: Record<string, unknown> = { ...rest };
//   if (image !== undefined) data.image = image || null;
//   if (nameEn !== undefined) data.nameEn = nameEn || null;
//   if (nameAr !== undefined) data.nameAr = nameAr || null;
//   if (excerptEn !== undefined) data.excerptEn = excerptEn || null;
//   if (excerptAr !== undefined) data.excerptAr = excerptAr || null;
//   if (descriptionEn !== undefined) data.descriptionEn = descriptionEn || null;
//   if (descriptionAr !== undefined) data.descriptionAr = descriptionAr || null;
//   if (specifications !== undefined) data.specifications = specifications ?? null;

//   try {
//     const product = await prisma.product.update({ where: { id }, data });
//     return NextResponse.json({ success: true, data: product });
//   } catch (err: unknown) {
//     if (
//       typeof err === 'object' &&
//       err !== null &&
//       'code' in err &&
//       (err as { code: string }).code === 'P2002'
//     ) {
//       return NextResponse.json(
//         { success: false, errors: { slug: 'Slug already exists' } },
//         { status: 409 },
//       );
//     }
//     console.error('Failed to update product:', err);
//     return NextResponse.json(
//       { success: false, errors: { server: 'Failed to update product' } },
//       { status: 500 },
//     );
//   }
// }

// // ── DELETE /api/products/[id] ─────────────────────────────────────────────────
// export async function DELETE(
//   _request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   const { id } = await params;

//   const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
//   if (!existing) {
//     return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
//   }

//   try {
//     // ProductImage rows are deleted automatically via onDelete: Cascade
//     await prisma.product.delete({ where: { id } });
//     return NextResponse.json({ success: true });
//   } catch (err) {
//     console.error('Failed to delete product:', err);
//     return NextResponse.json(
//       { success: false, error: 'Failed to delete product' },
//       { status: 500 },
//     );
//   }
// }


import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { revalidateProducts } from '@/lib/revalidate-products';
import { PRODUCT_FAMILIES, isFamilySlug } from '@/constants/product-categories';

// ── Validation schema (all fields optional for PATCH) ────────────────────────
const PatchProductSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(255).optional(),
  nameEn: z.string().trim().max(255).optional().or(z.literal('')),
  nameAr: z.string().trim().max(255).optional().or(z.literal('')),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase-hyphenated')
    .optional(),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters').max(500).optional(),
  excerptEn: z.string().trim().max(500).optional().or(z.literal('')),
  excerptAr: z.string().trim().max(500).optional().or(z.literal('')),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').optional(),
  descriptionEn: z.string().trim().optional().or(z.literal('')),
  descriptionAr: z.string().trim().optional().or(z.literal('')),
  image: z.string().trim().url('Image must be a valid URL').optional().or(z.literal('')),
  // '' = "no category chosen"; only accepted for legacy records that have none (checked in PATCH).
  categoryFamily: z.union([z.literal(''), z.enum(PRODUCT_FAMILIES)]).optional(),
  published: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  specifications: z.record(z.string(), z.string()).nullable().optional(),
  deletedImageIds: z.array(z.string()).optional(),
  primaryImageId: z.string().min(1).optional(),
});

// ── GET /api/products/[id] ───────────────────────────────────────────────────
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!product) {
    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: product });
}

// ── PATCH /api/products/[id] ────────────────────────────────────────────────
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // Ensure product exists
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, categoryFamily: true },
  });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, errors: { server: 'Invalid request body' } },
      { status: 400 },
    );
  }

  const parsed = PatchProductSchema.safeParse(rawBody);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'server');
      if (!errors[field]) errors[field] = issue.message;
    }
    return NextResponse.json({ success: false, errors }, { status: 400 });
  }

  const {
    image,
    nameEn,
    nameAr,
    excerptEn,
    excerptAr,
    descriptionEn,
    descriptionAr,
    specifications,
    categoryFamily,
    deletedImageIds,
    primaryImageId,
    ...rest
  } = parsed.data;

  // Build update payload ── only include fields that were sent
  const data: Record<string, unknown> = { ...rest };
  if (image !== undefined) data.image = image || null;
  if (nameEn !== undefined) data.nameEn = nameEn || null;
  if (nameAr !== undefined) data.nameAr = nameAr || null;
  if (excerptEn !== undefined) data.excerptEn = excerptEn || null;
  if (excerptAr !== undefined) data.excerptAr = excerptAr || null;
  if (descriptionEn !== undefined) data.descriptionEn = descriptionEn || null;
  if (descriptionAr !== undefined) data.descriptionAr = descriptionAr || null;
  if (specifications !== undefined) data.specifications = specifications ?? null;
  // Same rule as the edit form: a product that already has a category must keep
  // one; a legacy record without a category may be saved as-is (left untouched).
  if (categoryFamily === '') {
    if (existing.categoryFamily && isFamilySlug(existing.categoryFamily)) {
      return NextResponse.json(
        { success: false, errors: { categoryFamily: 'Please choose a product category' } },
        { status: 400 },
      );
    }
  } else if (categoryFamily !== undefined) {
    data.categoryFamily = categoryFamily;
  }

  try {
    const product = await prisma.$transaction(async (tx) => {
      // Delete only the requested images of this product; others keep their sortOrder.
      if (deletedImageIds && deletedImageIds.length > 0) {
        await tx.productImage.deleteMany({
          where: {
            id: { in: deletedImageIds },
            productId: id,
          },
        });
      }

      const updated = await tx.product.update({ where: { id }, data });

      // Keep exactly one primary image when the gallery was touched: the requested
      // one, else the existing primary, else the first image in sort order.
      if ((deletedImageIds && deletedImageIds.length > 0) || primaryImageId) {
        const remaining = await tx.productImage.findMany({
          where: { productId: id },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          select: { id: true, isPrimary: true },
        });
        const target =
          remaining.find((img) => img.id === primaryImageId) ??
          remaining.find((img) => img.isPrimary) ??
          remaining[0];
        const alreadyOk =
          !target || (target.isPrimary && remaining.filter((img) => img.isPrimary).length === 1);
        if (target && !alreadyOk) {
          await tx.productImage.updateMany({
            where: { productId: id, id: { not: target.id }, isPrimary: true },
            data: { isPrimary: false },
          });
          await tx.productImage.update({ where: { id: target.id }, data: { isPrimary: true } });
        }
      }

      return updated;
    });
    revalidateProducts();
    return NextResponse.json({ success: true, data: product });
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2002'
    ) {
      return NextResponse.json(
        { success: false, errors: { slug: 'Slug already exists' } },
        { status: 409 },
      );
    }
    console.error('Failed to update product:', err);
    return NextResponse.json(
      { success: false, errors: { server: 'Failed to update product' } },
      { status: 500 },
    );
  }
}

// ── DELETE /api/products/[id] ───────────────────────────────────────────────
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  }

  try {
    // ProductImage rows are deleted automatically via onDelete: Cascade
    await prisma.product.delete({ where: { id } });
    revalidateProducts();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Failed to delete product:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 },
    );
  }
}
