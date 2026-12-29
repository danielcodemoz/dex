const OPENVERSE_LICENSES: Record<string, string> = {
  cc0: 'CC0 1.0',
  pdm: 'Domínio público',
  by: 'CC BY',
  'by-sa': 'CC BY-SA',
  'by-nd': 'CC BY-ND',
  'by-nc': 'CC BY-NC',
  'by-nc-sa': 'CC BY-NC-SA',
  'by-nc-nd': 'CC BY-NC-ND',
};

export function stripHtml(value?: string | null): string {
  if (!value) return '';
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatOpenverseLicense(license?: string, version?: string): string {
  if (!license) return 'Licença Openverse — verificar na fonte';
  const key = license.toLowerCase();
  const label = OPENVERSE_LICENSES[key] ?? license.toUpperCase();
  return version ? `${label} ${version}` : label;
}

export function buildAttribution(parts: {
  title?: string;
  photographer?: string;
  license: string;
  sourceUrl?: string;
  source: string;
}): string {
  const bits = [
    parts.title,
    parts.photographer ? `por ${parts.photographer}` : undefined,
    parts.license,
    parts.source,
    parts.sourceUrl,
  ].filter(Boolean);
  return bits.join(' · ');
}
