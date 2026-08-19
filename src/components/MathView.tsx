import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathView: React.FC<MathViewProps> = ({ math, block = false, className = '' }) => {
  const containerRef = useRef<HTMLSpanElement | HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    try {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        output: 'htmlAndMathml',
      });
    } catch (err) {
      if (containerRef.current) {
        containerRef.current.innerText = math;
      }
    }
  }, [math, block]);

  if (block) {
    return <div ref={containerRef as React.RefObject<HTMLDivElement>} className={`my-2 overflow-x-auto py-1 ${className}`} />;
  }

  return <span ref={containerRef as React.RefObject<HTMLSpanElement>} className={`inline-block align-baseline ${className}`} />;
};
