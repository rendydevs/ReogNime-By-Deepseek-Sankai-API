import { useEffect, useState } from 'react';
import { api } from './api';

/**
 * Loads a 3360×800 Kitsu cover (when a confident, high-resolution match
 * exists) after the page has already rendered the provider artwork.
 * The image is decoded before the swap, so the hero never flashes a broken URL.
 */
export function useHdArtwork(title: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    setUrl(null);
    if (!title) return;
    const controller = new AbortController();
    let preloaded: HTMLImageElement | null = null;

    api
      .artwork(title, controller.signal)
      .then(({ data }) => {
        if (!data?.url || controller.signal.aborted) return;
        preloaded = new Image();
        preloaded.onload = () => {
          if (!controller.signal.aborted) setUrl(data.url);
        };
        preloaded.src = data.url;
      })
      .catch(() => {});

    return () => {
      controller.abort();
      if (preloaded) preloaded.onload = null;
    };
  }, [title]);

  return url;
}
