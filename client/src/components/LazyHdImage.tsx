import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { imageProxyUrl, mediaUrl } from '../lib/media';
import { useHdArtwork } from '../lib/useHdArtwork';

interface LazyHdImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  title: string;
  fallback: string | null | undefined;
}

/**
 * Small banner thumbnails only ask Kitsu for a high-resolution version when
 * they approach the viewport. The fallback is rendered immediately, so rows
 * never wait on the HD request.
 */
export function LazyHdImage({ title, fallback, ...props }: LazyHdImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const hdArtwork = useHdArtwork(nearViewport ? title : null);
  const [fallbackSrc, setFallbackSrc] = useState(fallback);
  const [proxyAttempted, setProxyAttempted] = useState(false);

  useEffect(() => {
    setFallbackSrc(fallback);
    setProxyAttempted(false);
  }, [fallback]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleError = () => {
    const proxied = imageProxyUrl(fallbackSrc);
    if (!hdArtwork && !proxyAttempted && proxied && proxied !== fallbackSrc) {
      setProxyAttempted(true);
      setFallbackSrc(proxied);
    }
  };

  return <img {...props} ref={ref} src={mediaUrl(hdArtwork ?? fallbackSrc)} onError={handleError} />;
}
