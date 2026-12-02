/**
 * Uploads product images through POST /api/upload/product-images, one file per
 * request so each request stays small for reverse proxies (e.g. nginx
 * client_max_body_size). Returns the stored URLs in the same order as `files`.
 */
export async function uploadProductImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append('images', file);

    const res = await fetch('/api/upload/product-images', { method: 'POST', body: formData });
    // Proxies answer 413/502 with HTML, so never assume a JSON body.
    const json = (await res.json().catch(() => null)) as { urls?: unknown; error?: unknown } | null;

    if (!res.ok || !json || !Array.isArray(json.urls) || json.urls.length === 0) {
      const reason =
        res.status === 413
          ? 'حجم فایل برای سرور بیش از حد مجاز است (413) / File too large for the server (413)'
          : typeof json?.error === 'string'
            ? json.error
            : `Image upload failed (HTTP ${res.status})`;
      throw new Error(`${file.name}: ${reason}`);
    }

    urls.push(...(json.urls as string[]));
  }

  return urls;
}
