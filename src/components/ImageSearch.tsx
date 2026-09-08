import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { ImageResult } from '../types';
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { invoke } from '@tauri-apps/api/core';

type ProviderFilter = 'all' | 'stock' | 'commons' | 'google';

export default function ImageSearch() {
  const { settings } = useSettings();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ImageResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hoveredImage, setHoveredImage] = useState<string | null>(null);
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>('all');

  const hasAnyProvider = 
    settings.enabledProviders.openverse ||
    settings.enabledProviders.wikimedia ||
    (settings.enabledProviders.pixabay && settings.pixabayApiKey) ||
    (settings.enabledProviders.pexels && settings.pexelsApiKey) ||
    (settings.enabledProviders.unsplash && settings.unsplashApiKey) ||
    (settings.enabledProviders.google && settings.googleApiKey && settings.googleCx);

  const searchImages = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    
    try {
      const allResults: ImageResult[] = [];
      const promises: Promise<ImageResult[]>[] = [];

      // Openverse (keyless, CC images)
      if (settings.enabledProviders.openverse) {
        promises.push(searchOpenverse(query, settings.openverseApiKey));
      }

      // Wikimedia Commons (keyless)
      if (settings.enabledProviders.wikimedia) {
        promises.push(searchWikimedia(query));
      }

      // Pixabay (requires key)
      if (settings.enabledProviders.pixabay && settings.pixabayApiKey) {
        promises.push(searchPixabay(query, settings.pixabayApiKey));
      }

      // Pexels (requires key)
      if (settings.enabledProviders.pexels && settings.pexelsApiKey) {
        promises.push(searchPexels(query, settings.pexelsApiKey));
      }

      // Unsplash (requires key)
      if (settings.enabledProviders.unsplash && settings.unsplashApiKey) {
        promises.push(searchUnsplash(query, settings.unsplashApiKey));
      }

      // Google Custom Search (requires key + CX)
      if (settings.enabledProviders.google && settings.googleApiKey && settings.googleCx) {
        promises.push(searchGoogleCSE(query, settings.googleApiKey, settings.googleCx));
      }

      // Execute all searches in parallel
      const resultsArrays = await Promise.allSettled(promises);
      
      resultsArrays.forEach((result) => {
        if (result.status === 'fulfilled') {
          allResults.push(...result.value);
        } else {
          console.error('Search provider error:', result.reason);
        }
      });

      // Dedupe by URL
      const uniqueResults = dedupeResults(allResults);
      
      // Filter by provider type if needed
      const filtered = filterByProvider(uniqueResults, providerFilter);
      
      setResults(filtered);
      if (filtered.length === 0) {
        setError('Nenhum resultado encontrado');
      }
    } catch (err) {
      setError('Erro ao pesquisar imagens');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const searchOpenverse = async (query: string, apiKey?: string): Promise<ImageResult[]> => {
    try {
      const headers: HeadersInit = apiKey 
        ? { 'Authorization': `Bearer ${apiKey}` }
        : {};
      
      const response = await fetch(
        `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=20`,
        { headers }
      );
      const data = await response.json();
      
      return (data.results || []).map((img: any) => ({
        id: `openverse-${img.id}`,
        url: img.url,
        thumbnail: img.thumbnail || img.url,
        width: img.width || 0,
        height: img.height || 0,
        source: 'openverse' as const,
        title: img.title,
        photographer: img.creator,
        photographerUrl: img.creator_url,
        downloadUrl: img.url,
        license: img.license,
        attribution: img.attribution,
        sourceUrl: img.foreign_landing_url,
      }));
    } catch (err) {
      console.error('Openverse search error:', err);
      return [];
    }
  };

  const searchWikimedia = async (query: string): Promise<ImageResult[]> => {
    try {
      const response = await fetch(
        `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=20&prop=imageinfo&iiprop=url|size|extmetadata&origin=*`
      );
      const data = await response.json();
      
      if (!data.query?.pages) return [];
      
      return Object.values(data.query.pages)
        .filter((page: any) => page.imageinfo?.[0])
        .map((page: any) => {
          const info = page.imageinfo[0];
          const meta = info.extmetadata || {};
          return {
            id: `wikimedia-${page.pageid}`,
            url: info.url,
            thumbnail: info.thumburl || info.url,
            width: info.width || 0,
            height: info.height || 0,
            source: 'wikimedia' as const,
            title: page.title?.replace('File:', ''),
            photographer: meta.Artist?.value,
            license: meta.LicenseShortName?.value || meta.License?.value,
            attribution: meta.Attribution?.value,
            sourceUrl: info.descriptionurl,
          };
        });
    } catch (err) {
      console.error('Wikimedia search error:', err);
      return [];
    }
  };

  const searchPixabay = async (query: string, apiKey: string): Promise<ImageResult[]> => {
    try {
      const response = await fetch(
        `https://pixabay.com/api/?key=${apiKey}&q=${encodeURIComponent(query)}&image_type=photo&per_page=20`
      );
      const data = await response.json();
      
      return (data.hits || []).map((img: any) => ({
        id: `pixabay-${img.id}`,
        url: img.largeImageURL,
        thumbnail: img.webformatURL,
        width: img.imageWidth,
        height: img.imageHeight,
        source: 'pixabay' as const,
        photographer: img.user,
        photographerUrl: `https://pixabay.com/users/${img.user}-${img.user_id}/`,
        downloadUrl: img.largeImageURL,
        license: 'Pixabay License',
        sourceUrl: img.pageURL,
      }));
    } catch (err) {
      console.error('Pixabay search error:', err);
      return [];
    }
  };

  const searchPexels = async (query: string, apiKey: string): Promise<ImageResult[]> => {
    try {
      const response = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=20`,
        {
          headers: {
            Authorization: apiKey,
          },
        }
      );
      const data = await response.json();
      
      return (data.photos || []).map((photo: any) => ({
        id: `pexels-${photo.id}`,
        url: photo.src.large2x,
        thumbnail: photo.src.medium,
        width: photo.width,
        height: photo.height,
        source: 'pexels' as const,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url,
        downloadUrl: photo.src.original,
        license: 'Pexels License',
        sourceUrl: photo.url,
      }));
    } catch (err) {
      console.error('Pexels search error:', err);
      return [];
    }
  };

  const searchUnsplash = async (query: string, apiKey: string): Promise<ImageResult[]> => {
    try {
      const response = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=20`,
        {
          headers: {
            Authorization: `Client-ID ${apiKey}`,
          },
        }
      );
      const data = await response.json();
      
      return (data.results || []).map((photo: any) => ({
        id: `unsplash-${photo.id}`,
        url: photo.urls.regular,
        thumbnail: photo.urls.small,
        width: photo.width,
        height: photo.height,
        source: 'unsplash' as const,
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html,
        downloadUrl: photo.urls.full,
        license: 'Unsplash License',
        sourceUrl: photo.links.html,
      }));
    } catch (err) {
      console.error('Unsplash search error:', err);
      return [];
    }
  };

  const searchGoogleCSE = async (query: string, apiKey: string, cx: string): Promise<ImageResult[]> => {
    try {
      const response = await fetch(
        `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query)}&searchType=image&num=10`
      );
      const data = await response.json();
      
      return (data.items || []).map((item: any) => ({
        id: `google-${item.link}`,
        url: item.link,
        thumbnail: item.image.thumbnailLink,
        width: item.image.width,
        height: item.image.height,
        source: 'google' as const,
        title: item.title,
        downloadUrl: item.link,
        sourceUrl: item.image.contextLink,
      }));
    } catch (err) {
      console.error('Google CSE search error:', err);
      return [];
    }
  };

  const dedupeResults = (results: ImageResult[]): ImageResult[] => {
    const seen = new Set<string>();
    return results.filter((result) => {
      if (seen.has(result.url)) return false;
      seen.add(result.url);
      return true;
    });
  };

  const filterByProvider = (results: ImageResult[], filter: ProviderFilter): ImageResult[] => {
    if (filter === 'all') return results;
    
    if (filter === 'stock') {
      return results.filter(r => ['pexels', 'unsplash', 'pixabay'].includes(r.source));
    }
    
    if (filter === 'commons') {
      return results.filter(r => ['openverse', 'wikimedia'].includes(r.source));
    }
    
    if (filter === 'google') {
      return results.filter(r => r.source === 'google');
    }
    
    return results;
  };

  const copyImage = async (image: ImageResult) => {
    try {
      await invoke('copy_image_to_clipboard', { url: image.url });
    } catch (err) {
      console.error('Failed to copy image:', err);
      alert('Erro ao copiar imagem');
    }
  };

  const saveImage = async (image: ImageResult) => {
    try {
      const ext = image.url.split('.').pop()?.split('?')[0] || 'jpg';
      const filePath = await save({
        defaultPath: `forense-cover-${Date.now()}.${ext}`,
        filters: [{
          name: 'Image',
          extensions: ['jpg', 'jpeg', 'png', 'webp']
        }]
      });

      if (filePath) {
        const response = await fetch(image.downloadUrl || image.url);
        const blob = await response.blob();
        const arrayBuffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        await writeFile(filePath, uint8Array);
      }
    } catch (err) {
      console.error('Failed to save image:', err);
      alert('Erro ao salvar imagem');
    }
  };

  const openSource = (url?: string) => {
    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="p-6">
      {/* Search Bar */}
      <div className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchImages()}
            placeholder="Pesquisar no Google Imagens..."
            className="flex-1 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-dex-purple-500"
          />
          <button
            onClick={searchImages}
            disabled={loading}
            className="px-6 py-3 bg-dex-purple-600 text-white rounded-lg hover:bg-dex-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? 'Pesquisando...' : 'Pesquisar'}
          </button>
        </div>

        {/* Provider Filter Chips */}
        <div className="flex gap-2 mt-3">
          {(['all', 'stock', 'commons', 'google'] as ProviderFilter[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setProviderFilter(filter)}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                providerFilter === filter
                  ? 'bg-dex-purple-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {filter === 'all' && 'Todos'}
              {filter === 'stock' && 'Stock'}
              {filter === 'commons' && 'Commons'}
              {filter === 'google' && 'Google CSE'}
            </button>
          ))}
        </div>

        {/* Info Message */}
        {!hasAnyProvider ? (
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Sem chaves configuradas:</strong> Openverse e Wikimedia Commons funcionam sem chaves. 
              Configure Pixabay, Pexels, Unsplash ou Google CSE nas Configurações para mais resultados.
            </p>
          </div>
        ) : (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              <strong>Forense (forensemz.com):</strong> Para capas de notícias, verifique a licença de cada imagem. 
              Openverse e Wikimedia geralmente têm imagens com licenças claras (CC, domínio público).
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {results.map((image) => (
            <div
              key={image.id}
              className="relative group"
              onMouseEnter={() => setHoveredImage(image.id)}
              onMouseLeave={() => setHoveredImage(null)}
            >
              <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
                <img
                  src={image.thumbnail}
                  alt={image.title || ''}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Hover Actions */}
              {hoveredImage === image.id && (
                <div className="absolute inset-0 bg-black bg-opacity-70 rounded-lg flex flex-col items-center justify-center gap-2 p-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyImage(image)}
                      className="px-3 py-1.5 bg-white text-gray-900 rounded text-sm font-medium hover:bg-gray-100 transition-colors"
                    >
                      Copiar
                    </button>
                    <button
                      onClick={() => saveImage(image)}
                      className="px-3 py-1.5 bg-white text-gray-900 rounded text-sm font-medium hover:bg-gray-100 transition-colors"
                    >
                      Salvar
                    </button>
                    <button
                      disabled
                      className="px-3 py-1.5 bg-gray-400 text-gray-600 rounded text-sm font-medium cursor-not-allowed opacity-50"
                      title="Remover fundo não disponível"
                    >
                      Remover BG
                    </button>
                  </div>
                  {image.sourceUrl && (
                    <button
                      onClick={() => openSource(image.sourceUrl)}
                      className="px-3 py-1 bg-dex-purple-600 text-white rounded text-xs font-medium hover:bg-dex-purple-700 transition-colors"
                    >
                      Ver Fonte
                    </button>
                  )}
                </div>
              )}

              {/* Source Badge */}
              <div className="absolute top-2 right-2 px-2 py-1 bg-black bg-opacity-70 rounded text-xs text-white uppercase">
                {image.source}
              </div>

              {/* Metadata */}
              <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                {image.title && (
                  <div className="font-medium truncate">{image.title}</div>
                )}
                {image.photographer && (
                  <div className="truncate">por {image.photographer}</div>
                )}
                <div className="flex justify-between items-center mt-1">
                  {image.license && (
                    <span className="text-green-600 dark:text-green-400 truncate flex-1">
                      {image.license}
                    </span>
                  )}
                  {image.width > 0 && (
                    <span className="text-gray-500 dark:text-gray-500">
                      {image.width}×{image.height}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {results.length === 0 && !loading && !error && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <svg
            className="w-16 h-16 mx-auto mb-4 opacity-50"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <p className="mb-2">Pesquise imagens para capas de notícias Forense</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Openverse + Wikimedia Commons funcionam sem chaves
          </p>
        </div>
      )}
    </div>
  );
}
