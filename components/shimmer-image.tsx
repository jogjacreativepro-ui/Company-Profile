"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ShimmerImageProps {
  src: string;
  alt?: string;
  width: number;
  height: number;
  sizes?: string;
  ariaHidden?: boolean;
}

function isOptimizableLocalImage(src: string): boolean {
  return src.startsWith("/") && !src.startsWith("//") && !src.startsWith("/api/");
}

export function ShimmerImage({
  src,
  alt = "",
  width,
  height,
  sizes = "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 460px",
  ariaHidden,
}: ShimmerImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div className="jcp-img-fallback" aria-hidden={ariaHidden || undefined}>
        <span>Pratinjau belum tersedia</span>
      </div>
    );
  }

  const className = `jcp-shimmer-img${loaded ? " is-loaded" : ""}`;

  if (isOptimizableLocalImage(src)) {
    return (
      <Image
        ref={imgRef}
        src={src}
        alt={alt}
        aria-hidden={ariaHidden || undefined}
        width={width}
        height={height}
        sizes={sizes}
        quality={75}
        loading="lazy"
        decoding="async"
        className={className}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      aria-hidden={ariaHidden || undefined}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={className}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
