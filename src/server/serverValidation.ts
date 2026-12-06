import net from 'node:net';

export function isPrivateOrReservedIp(rawIp: string): boolean {
  let ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  const zoneIdx = ip.indexOf('%');
  if (zoneIdx !== -1) ip = ip.slice(0, zoneIdx);

  if (ip.startsWith('::ffff:')) {
    const mapped = ip.slice('::ffff:'.length);
    if (net.isIPv4(mapped)) {
      ip = mapped;
    } else if (/^[0-9a-f]{1,4}:[0-9a-f]{1,4}$/.test(mapped)) {
      const [hi, lo] = mapped.split(':').map((h) => parseInt(h, 16));
      ip = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
    }
  }

  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true; // 0.0.0.0/8, 10.0.0.0/8, 127.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a === 169 && b === 254) return true; // Link-local 169.254.0.0/16
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918 172.16.0.0/12
    if (a === 192 && b === 0) return true; // IETF / TEST-NET-1
    if (a === 192 && b === 168) return true; // RFC1918 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking 198.18.0.0/15
    if (a === 198 && b === 51 && parts[2] === 100) return true; // TEST-NET-2 198.51.100.0/24
    if (a === 203 && b === 0 && parts[2] === 113) return true; // TEST-NET-3 203.0.113.0/24
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    if (ip === '::' || ip === '::1') return true;
    if (/^(fc|fd)[0-9a-f]{2}:/.test(ip) || /^(fc|fd)[0-9a-f]{0,2}$/.test(ip.split(':')[0] || '')) return true; // ULA fc00::/7
    if (/^fe[89ab][0-9a-f]:/.test(ip)) return true; // Link-local fe80::/10
    if (ip.startsWith('ff')) return true; // Multicast ff00::/8
    if (ip.startsWith('2001:db8:')) return true; // Documentation
    if (ip.startsWith('64:ff9b:')) return true; // NAT64 well-known & local-use prefix
    if (ip.startsWith('100::')) return true; // Discard-Only 100::/64
    return false;
  }

  return true;
}

export function isBlockedConnectorUrl(parsedUrl: URL): boolean {
  const host = parsedUrl.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const hasDisallowedPort = Boolean(parsedUrl.port && parsedUrl.port !== '443');
  return (
    parsedUrl.protocol !== 'https:' ||
    hasDisallowedPort ||
    Boolean(parsedUrl.username) ||
    Boolean(parsedUrl.password) ||
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost') ||
    (net.isIP(host) !== 0 && isPrivateOrReservedIp(host))
  );
}

export function buildConnectorHostAllowlist(
  connectors: ReadonlyArray<{ sampleEndpoint?: string }>
): Set<string> {
  const hosts = new Set<string>();
  for (const connector of connectors) {
    if (!connector?.sampleEndpoint) continue;
    try {
      const parsed = new URL(connector.sampleEndpoint.replace(/\{[^}]+\}/g, 'GHA'));
      const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
      if (parsed.protocol === 'https:' && host) {
        hosts.add(host);
      }
    } catch {
      // Ignore malformed registry entries
    }
  }
  return hosts;
}

export function isAllowedConnectorHost(rawHost: string, allowlist: ReadonlySet<string>): boolean {
  const host = rawHost.trim().toLowerCase().replace(/^\[|\]$/g, '');
  return Boolean(host && allowlist.has(host));
}

export function normalizeConnectorIso3(countryIso3: unknown): string {
  return String(countryIso3 || 'GHA').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'GHA';
}
