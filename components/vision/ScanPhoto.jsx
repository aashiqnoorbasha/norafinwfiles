import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { createSignedUrl } from '@/lib/vision';

export default function ScanPhoto({ uri, alt = 'Meal photo', className = '' }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setUrl('');
    setFailed(false);
    if (!uri) return undefined;
    createSignedUrl(uri, 3600)
      .then((signed) => {
        if (active) setUrl(signed);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [uri]);

  if (!uri || failed) {
    return (
      <div className={`grid place-items-center bg-snoozely-muted/10 text-snoozely-muted ${className}`}>
        <ImageOff className="w-5 h-5" strokeWidth={1.5} />
      </div>
    );
  }

  if (!url) {
    return <div className={`animate-pulse bg-snoozely-muted/10 ${className}`} aria-label="Loading meal photo" />;
  }

  return <img src={url} alt={alt} className={`object-cover ${className}`} />;
}
