import JSZip from "jszip";

/**
 * Generate a zip file from a website_ready payload.
 *
 * Extracts inline <style> blocks into styles.css, rewrites the HTML to use
 * a <link> tag, fetches images and includes them in an images/ folder with
 * relative paths.
 */
export async function generateZip(
  html: string,
  css: string | null,
  images: Array<{ filename: string; url: string }>
): Promise<Blob> {
  const zip = new JSZip();

  // Extract inline <style> into styles.css and replace with <link>
  let processedHtml = html;
  let extractedCss = css ?? "";

  // Pull all <style>…</style> blocks out of the HTML
  const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let match;
  while ((match = styleRegex.exec(html)) !== null) {
    extractedCss += match[1] + "\n";
  }
  processedHtml = processedHtml.replace(styleRegex, "");

  // Insert <link> to styles.css in <head> (or before </head>)
  if (extractedCss.trim()) {
    zip.file("styles.css", extractedCss.trim());
    if (processedHtml.includes("</head>")) {
      processedHtml = processedHtml.replace(
        "</head>",
        '  <link rel="stylesheet" href="styles.css">\n</head>'
      );
    } else {
      // No <head> tag — prepend the link
      processedHtml =
        '<link rel="stylesheet" href="styles.css">\n' + processedHtml;
    }
  }

  // Fetch images and rewrite URLs to relative paths
  const imagePromises = images.map(async ({ filename, url }) => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return;
      const blob = await resp.blob();
      zip.file(`images/${filename}`, blob);
      // Rewrite all occurrences of this URL in the HTML to the local path
      processedHtml = processedHtml.split(url).join(`images/${filename}`);
    } catch {
      // Skip images that can't be fetched — the URL stays as-is
    }
  });

  await Promise.all(imagePromises);

  zip.file("index.html", processedHtml);

  return zip.generateAsync({ type: "blob" });
}

/** Trigger a browser download of a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
