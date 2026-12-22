'use client';

import { useEffect } from 'react';
import { GlassSurface } from '@moerat/liquid-glass/react';

interface BlogErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function BlogError({ error, reset }: BlogErrorProps): React.JSX.Element {
  useEffect(() => {
    console.error('Blog error:', error);
  }, [error]);

  return (
    <section className="space-y-3 px-6">
      <h1 className="font-serif text-3xl italic leading-none">Unable to load articles</h1>
      <p className="text-sm text-muted-foreground">
        Check your connection and try again.
      </p>
      <GlassSurface
        as="button"
        radius="capsule"
        className="glass cursor-pointer rounded-full border px-4 py-2 font-mono text-xs active:scale-95"
        onClick={reset}
        type="button"
      >
        Try again
      </GlassSurface>
    </section>
  );
}
