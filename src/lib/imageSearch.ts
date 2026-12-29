import { requestJson } from './http';
import { buildAttribution, formatOpenverseLicense, stripHtml } from './licenses';
import { dedupeResults, filterByProvider, rankResults } from './ranking';
import type { ImageResult, ProviderFilter, Settings } from '../types';

export interface ProviderReport {
  source: ImageResult['source'];
  ok: boolean;
  count: number;
  error?: string;
}

export interface SearchOutcome {
  results: ImageResult[];
  reports: ProviderReport[];
}

interface OpenverseResponse {
  results?: Array<{
    id: string;
    url: string;
    thumbnail?: string;
    width?: number;
    height?: number;
    title?: string;
    creator?: string;
    creator_url?: string;
    license?: string;
    license_version?: string;
    attribution?: string;
    foreign_landing_url?: string;
  }>;
}

interface WikimediaResponse {
  error?: { info?: string };
  query?: {
    pages?: Record<
      string,
      {
        pageid: number;
        title?: string;
        imageinfo?: Array<{
          url: string;
          thumburl?: string;
          descriptionurl?: string;
          width?: number;
          height?: number;
          mime?: string;
          extmetadata?: Record<string, { value?: string }>;
        }>;
      }
    >;
  };
}

function asError(error: unknown): string {
  return error instanceof Error ? error.message : 'Erro desconhecido';
}

async function searchOpenverse(query: string, apiKey?: string): Promise<ImageResult[]> {
  const headers: Record<string, string> = {};
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const data = await requestJson<OpenverseResponse>(
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=20`,
    { headers },
  );

  return (data.results ?? []).map((img) => {
    const license = formatOpenverseLicense(img.license, img.license_version);
    const photographer = img.creator;
    return {
      id: `openverse-${img.id}`,
      url: img.url,
      thumbnail: img.thumbnail || img.url,
      width: img.width || 0,
      height: img.height || 0,
      source: 'openverse' as const,
      title: img.title,
      photographer,
      photographerUrl: img.creator_url,
      downloadUrl: img.url,
      license,
      attribution:
        img.attribution ||
        buildAttribution({
          title: img.title,
          photographer,
          license,
          sourceUrl: img.foreign_landing_url,
          source: 'Openverse',
        }),
      sourceUrl: img.foreign_landing_url,
    };
  });
}

async function searchWikimedia(query: string): Promise<ImageResult[]> {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
    `&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}` +
    '&gsrlimit=20&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=640';

  let data = await requestJson<WikimediaResponse>(url);
  if (data.error?.info?.toLowerCase().includes('too busy')) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    data = await requestJson<WikimediaResponse>(url);
  }
  if (data.error) {
    throw new Error(data.error.info || 'Wikimedia Commons indisponível');
  }

  const pages = Object.values(data.query?.pages ?? {});
  return pages
    .filter((page) => page.imageinfo?.[0] && (!page.imageinfo[0].mime || page.imageinfo[0].mime.startsWith('image/')))
    .map((page) => {
      const info = page.imageinfo![0];
      const meta = info.extmetadata ?? {};
      const photographer = stripHtml(meta.Artist?.value) || stripHtml(meta.Credit?.value);
      const license =
        stripHtml(meta.LicenseShortName?.value) ||
        stripHtml(meta.License?.value) ||
        'Ver licença na fonte Wikimedia';
      const title = page.title?.replace(/^File:/, '');
      return {
        id: `wikimedia-${page.pageid}`,
        url: info.url,
        thumbnail: info.thumburl || info.url,
        width: info.width || 0,
        height: info.height || 0,
        source: 'wikimedia' as const,
        title,
        photographer,
        downloadUrl: info.url,
        license,
        attribution: buildAttribution({
          title,
          photographer,
          license,
          sourceUrl: info.descriptionurl,
          source: 'Wikimedia Commons',
        }),
        sourceUrl: info.descriptionurl,
      };
    });
}

async function searchPixabay(query: string, apiKey: string): Promise<ImageResult[]> {
  const data = await requestJson<{
    hits?: Array<{
      id: number;
      largeImageURL: string;
      webformatURL: string;
      imageWidth: number;
      imageHeight: number;
      user: string;
      user_id: number;
      pageURL: string;
      tags?: string;
    }>;
  }>(
    `https://pixabay.com/api/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&image_type=photo&per_page=20&safesearch=true`,
  );

  return (data.hits ?? []).map((img) => {
    const license = 'Pixabay License';
    return {
      id: `pixabay-${img.id}`,
      url: img.largeImageURL,
      thumbnail: img.webformatURL,
      width: img.imageWidth,
      height: img.imageHeight,
      source: 'pixabay' as const,
      title: img.tags,
      photographer: img.user,
      photographerUrl: `https://pixabay.com/users/${img.user}-${img.user_id}/`,
      downloadUrl: img.largeImageURL,
      license,
      attribution: buildAttribution({
        title: img.tags,
        photographer: img.user,
        license,
        sourceUrl: img.pageURL,
        source: 'Pixabay',
      }),
      sourceUrl: img.pageURL,
    };
  });
}

async function searchPexels(query: string, apiKey: string): Promise<ImageResult[]> {
  const data = await requestJson<{
    photos?: Array<{
      id: number;
      width: number;
      height: number;
      url: string;
      photographer: string;
      photographer_url: string;
      alt?: string;
      src: { large2x: string; medium: string; original: string };
    }>;
  }>(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=20`, {
    headers: { Authorization: apiKey },
  });

  return (data.photos ?? []).map((photo) => {
    const license = 'Pexels License';
    return {
      id: `pexels-${photo.id}`,
      url: photo.src.large2x,
      thumbnail: photo.src.medium,
      width: photo.width,
      height: photo.height,
      source: 'pexels' as const,
      title: photo.alt,
      photographer: photo.photographer,
      photographerUrl: photo.photographer_url,
      downloadUrl: photo.src.original,
      license,
      attribution: buildAttribution({
        title: photo.alt,
        photographer: photo.photographer,
        license,
        sourceUrl: photo.url,
        source: 'Pexels',
      }),
      sourceUrl: photo.url,
    };
  });
}

async function searchUnsplash(query: string, apiKey: string): Promise<ImageResult[]> {
  const data = await requestJson<{
    results?: Array<{
      id: string;
      width: number;
      height: number;
      alt_description?: string;
      urls: { regular: string; small: string; full: string };
      links: { html: string };
      user: { name: string; links: { html: string } };
    }>;
  }>(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=20`, {
    headers: { Authorization: `Client-ID ${apiKey}` },
  });

  return (data.results ?? []).map((photo) => {
    const license = 'Unsplash License';
    return {
      id: `unsplash-${photo.id}`,
      url: photo.urls.regular,
      thumbnail: photo.urls.small,
      width: photo.width,
      height: photo.height,
      source: 'unsplash' as const,
      title: photo.alt_description,
      photographer: photo.user.name,
      photographerUrl: photo.user.links.html,
      downloadUrl: photo.urls.full,
      license,
      attribution: buildAttribution({
        title: photo.alt_description,
        photographer: photo.user.name,
        license,
        sourceUrl: photo.links.html,
        source: 'Unsplash',
      }),
      sourceUrl: photo.links.html,
    };
  });
}

async function searchGoogleCSE(query: string, apiKey: string, cx: string): Promise<ImageResult[]> {
  const pages = [1, 11];
  const collected: ImageResult[] = [];

  for (const start of pages) {
    const params = new URLSearchParams({
      key: apiKey,
      cx,
      q: query,
      searchType: 'image',
      num: '10',
      start: String(start),
      safe: 'active',
    });
    const data = await requestJson<{
      error?: { message?: string };
      items?: Array<{
        link: string;
        title?: string;
        snippet?: string;
        image?: {
          thumbnailLink?: string;
          contextLink?: string;
          width?: number;
          height?: number;
        };
      }>;
    }>(`https://www.googleapis.com/customsearch/v1?${params.toString()}`);

    if (data.error?.message) {
      throw new Error(data.error.message);
    }

    for (const item of data.items ?? []) {
      const license = 'Verificar licença na fonte original';
      collected.push({
        id: `google-${item.link}-${start}`,
        url: item.link,
        thumbnail: item.image?.thumbnailLink || item.link,
        width: item.image?.width || 0,
        height: item.image?.height || 0,
        source: 'google',
        title: item.title,
        downloadUrl: item.link,
        license,
        attribution: buildAttribution({
          title: item.title,
          license,
          sourceUrl: item.image?.contextLink,
          source: 'Google Programmable Search',
        }),
        sourceUrl: item.image?.contextLink,
      });
    }
  }

  return collected;
}

export async function searchFederatedImages(
  query: string,
  settings: Settings,
  filter: ProviderFilter,
): Promise<SearchOutcome> {
  const jobs: Array<{ source: ImageResult['source']; run: () => Promise<ImageResult[]> }> = [];

  if (settings.enabledProviders.openverse) {
    jobs.push({ source: 'openverse', run: () => searchOpenverse(query, settings.openverseApiKey) });
  }
  if (settings.enabledProviders.wikimedia) {
    jobs.push({ source: 'wikimedia', run: () => searchWikimedia(query) });
  }
  if (settings.enabledProviders.pixabay && settings.pixabayApiKey) {
    jobs.push({ source: 'pixabay', run: () => searchPixabay(query, settings.pixabayApiKey!) });
  }
  if (settings.enabledProviders.pexels && settings.pexelsApiKey) {
    jobs.push({ source: 'pexels', run: () => searchPexels(query, settings.pexelsApiKey!) });
  }
  if (settings.enabledProviders.unsplash && settings.unsplashApiKey) {
    jobs.push({ source: 'unsplash', run: () => searchUnsplash(query, settings.unsplashApiKey!) });
  }
  if (settings.enabledProviders.google && settings.googleApiKey && settings.googleCx) {
    jobs.push({
      source: 'google',
      run: () => searchGoogleCSE(query, settings.googleApiKey!, settings.googleCx!),
    });
  }

  const settled = await Promise.allSettled(jobs.map((job) => job.run()));
  const reports: ProviderReport[] = [];
  const collected: ImageResult[] = [];

  settled.forEach((result, index) => {
    const source = jobs[index].source;
    if (result.status === 'fulfilled') {
      collected.push(...result.value);
      reports.push({ source, ok: true, count: result.value.length });
    } else {
      reports.push({ source, ok: false, count: 0, error: asError(result.reason) });
    }
  });

  const ranked = rankResults(dedupeResults(collected));
  return {
    results: filterByProvider(ranked, filter),
    reports,
  };
}

export function availableProviderHint(settings: Settings): string[] {
  const hints: string[] = [];
  if (settings.enabledProviders.openverse) hints.push('Openverse');
  if (settings.enabledProviders.wikimedia) hints.push('Wikimedia');
  if (settings.enabledProviders.pixabay && !settings.pixabayApiKey) hints.push('Pixabay (chave em falta)');
  if (settings.enabledProviders.pexels && !settings.pexelsApiKey) hints.push('Pexels (chave em falta)');
  if (settings.enabledProviders.unsplash && !settings.unsplashApiKey) hints.push('Unsplash (chave em falta)');
  if (settings.enabledProviders.google && !(settings.googleApiKey && settings.googleCx)) {
    hints.push('Google CSE (chave/CX em falta)');
  }
  return hints;
}
