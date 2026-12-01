import { readFile } from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

// Production Next.js indexes public files at startup; new uploads need a handler.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:jpe?g|png|webp)$/.test(filename)) {
    return NextResponse.json({ error: 'Image not found' }, { status: 404 });
  }

  try {
    const file = await readFile(
      path.join(process.cwd(), 'public', 'uploads', 'products', filename),
    );
    const extension = path.extname(filename).slice(1);
    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': CONTENT_TYPES[extension],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }
    console.error('Failed to read product image:', error);
    return NextResponse.json({ error: 'Failed to read product image' }, { status: 500 });
  }
}
