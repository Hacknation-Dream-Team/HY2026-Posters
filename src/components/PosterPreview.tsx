import React, { useEffect, useRef, useState } from 'react';
import { getTemplateDefinition, type PosterTemplateProps } from '../templates';

interface PosterPreviewProps extends PosterTemplateProps {
  posterContainerRef: React.RefObject<HTMLDivElement | null>;
}

export const PosterPreview: React.FC<PosterPreviewProps> = ({
  posterContainerRef,
  ...templateProps
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(0.75);

  useEffect(() => {
    const updateScale = () => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const availableW = Math.max(240, wrapper.clientWidth - 24);
      const availableH = Math.max(320, wrapper.clientHeight - 24);
      const nextScale = Math.min(availableW / 794, availableH / 1123, 1);
      setScale(nextScale);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (wrapperRef.current) observer.observe(wrapperRef.current);
    window.addEventListener('resize', updateScale);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const { Component: ActiveTemplateComponent } = getTemplateDefinition(
    templateProps.config.templateId
  );

  return (
    <div
      ref={wrapperRef}
      className="poster-scaler-box w-full h-full flex items-start justify-center overflow-y-auto p-3 print:p-0 print:overflow-visible"
    >
      <div
        className="relative poster-print-inner"
        style={{
          width: `${Math.round(794 * scale)}px`,
          height: `${Math.round(1123 * scale)}px`,
        }}
      >
        <div
          ref={posterContainerRef}
          className="origin-top-left poster-print-inner"
          style={{
            width: '794px',
            height: '1123px',
            transform: `scale(${scale})`,
          }}
        >
          <ActiveTemplateComponent {...templateProps} />
        </div>
      </div>
    </div>
  );
};
