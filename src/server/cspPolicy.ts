import crypto from 'node:crypto';

/**
 * Extracts unique SHA-256 CSP tokens for every inline <script> block in an HTML document.
 * Shared between Express runtime CSP headers (server.ts) and static build <meta> CSP injection (vite.config.ts).
 */
export function extractInlineScriptHashesFromHtml(html: string): string[] {
  const hashes: string[] = [];
  const scriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const body = match[1];
    if (body && body.trim().length > 0) {
      const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
      const token = `'sha256-${digest}'`;
      if (!hashes.includes(token)) {
        hashes.push(token);
      }
    }
  }
  return hashes;
}

export interface BuildAtlasCspOptions {
  connectSrcAllowlist: ReadonlyArray<string>;
  scriptSrcTokens: ReadonlyArray<string>;
  isProd: boolean;
  isDocsRoute?: boolean;
}

/**
 * Builds the canonical Content-Security-Policy string for both Express responses and static Vite builds.
 * Enforces strict zero-'unsafe-inline' style CSP on all production SPA routes.
 */
export function buildAtlasCsp({
  connectSrcAllowlist,
  scriptSrcTokens,
  isProd,
  isDocsRoute = false,
}: BuildAtlasCspOptions): string {
  const styleDirectives =
    isProd && !isDocsRoute
      ? ["style-src 'self'", "style-src-elem 'self'", "style-src-attr 'none'"]
      : ["style-src 'self' 'unsafe-inline'"];

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    ...styleDirectives,
    "worker-src 'self' blob:",
    `script-src ${scriptSrcTokens.join(' ')}`,
    `connect-src ${connectSrcAllowlist.join(' ')}${isProd ? '' : ' ws: wss:'}`,
  ].join('; ');
}
