import React from 'react';
import type { PosterTemplateId } from '../types/poster';

interface TemplateThumbnailProps {
  templateId: PosterTemplateId;
}

/**
 * Schematic A4 miniature preview representing each template's real layout and palette.
 */
export const TemplateThumbnail: React.FC<TemplateThumbnailProps> = ({ templateId }) => {
  switch (templateId) {
    case 'high-contrast-mono':
      return (
        <div className="w-full aspect-[210/297] bg-white border border-slate-300 rounded overflow-hidden flex flex-col text-[0px] select-none shadow-sm">
          <div className="h-1.5 w-full hazard-stripes-mono" />
          <div className="px-2 py-1.5 border-b-2 border-neutral-900 flex items-center justify-between gap-1">
            <div className="flex items-center gap-1 flex-1">
              <div className="w-3 h-3 rounded-full border border-neutral-900 flex-shrink-0" />
              <div className="space-y-0.5 flex-1">
                <div className="h-1.5 w-4/5 bg-neutral-900 rounded-sm" />
                <div className="h-1 w-3/5 bg-neutral-400 rounded-sm" />
              </div>
            </div>
            <div className="w-3.5 h-3 border border-neutral-900 rounded-sm" />
          </div>
          <div className="px-2 py-1 border-b border-neutral-400">
            <div className="h-1 w-2/3 bg-neutral-700 rounded-sm" />
          </div>
          <div className="flex-1 p-1.5">
            <div className="w-full h-full bg-neutral-200 border border-neutral-900 relative flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-neutral-900" />
              <div className="w-1.5 h-1.5 rounded-full bg-neutral-600 absolute top-2 left-3" />
              <div className="w-1.5 h-1.5 rounded-full bg-neutral-600 absolute bottom-3 right-3" />
            </div>
          </div>
          <div className="px-1.5 pb-1.5 space-y-1">
            <div className="h-2 border border-neutral-900 rounded-sm" />
            <div className="h-2 border border-neutral-900 rounded-sm" />
            <div className="h-2 border border-neutral-900 rounded-sm" />
            <div className="flex items-center justify-between pt-0.5 border-t border-neutral-900">
              <div className="h-1.5 w-2/3 bg-neutral-400 rounded-sm" />
              <div className="w-3 h-3 border border-neutral-900 bg-neutral-200" />
            </div>
          </div>
          <div className="h-1.5 w-full hazard-stripes-mono" />
        </div>
      );

    case 'civil-defense-iso':
      return (
        <div className="w-full aspect-[210/297] bg-white border border-slate-300 rounded overflow-hidden flex flex-col select-none shadow-sm">
          <div className="h-2 w-full hazard-stripes-amber" />
          <div className="bg-slate-900 px-2 py-1.5 flex items-center justify-between gap-1">
            <div className="space-y-0.5 flex-1">
              <div className="h-1 w-1/2 bg-amber-400 rounded-sm" />
              <div className="h-1.5 w-5/6 bg-amber-400 rounded-sm" />
            </div>
            <div className="w-3 h-3 bg-red-600 rounded-sm border border-red-300" />
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-amber-50 border-b border-amber-400">
            <div className="h-3 bg-white border border-amber-400 rounded-sm" />
            <div className="h-3 bg-slate-900 rounded-sm" />
          </div>
          <div className="flex-1 bg-amber-50/40 relative flex items-center justify-center border-b-2 border-slate-900">
            <div className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
            <div className="w-2 h-2 rounded-full bg-orange-500 border border-slate-900 absolute top-3 right-4" />
            <div className="w-2 h-2 rounded-full bg-orange-500 border border-slate-900 absolute bottom-4 left-3" />
          </div>
          <div className="p-1.5 space-y-1">
            <div className="grid grid-cols-3 gap-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-5 border border-amber-500 rounded-sm overflow-hidden">
                  <div className="h-1.5 bg-amber-200" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-0.5 border-t border-slate-200">
              <div className="h-1.5 w-2/3 bg-red-200 rounded-sm" />
              <div className="w-3 h-3 bg-slate-300 border border-slate-400" />
            </div>
          </div>
          <div className="h-2 w-full hazard-stripes-amber" />
        </div>
      );

    case 'housing-notice':
      return (
        <div className="w-full aspect-[210/297] bg-white border border-slate-300 rounded overflow-hidden flex flex-col select-none shadow-sm">
          <div className="bg-blue-900 px-2 py-2 border-b-2 border-red-600 flex items-center justify-between">
            <div className="space-y-0.5 flex-1">
              <div className="h-1 w-1/2 bg-blue-300 rounded-sm" />
              <div className="h-1.5 w-4/5 bg-white rounded-sm" />
            </div>
            <div className="w-3.5 h-3.5 rounded-full bg-orange-500 border border-white" />
          </div>
          <div className="grid grid-cols-2 gap-1 px-2 py-1 bg-blue-50 border-b border-blue-200">
            <div className="h-1.5 bg-blue-900/30 rounded-sm" />
            <div className="h-1.5 bg-blue-900/20 rounded-sm" />
          </div>
          <div className="flex-1 p-1.5">
            <div className="w-full h-full bg-slate-100 border border-blue-900 rounded-sm relative flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
              <div className="w-2 h-2 rounded-full bg-orange-500 absolute top-2 left-3" />
              <div className="w-2 h-2 rounded-full bg-orange-500 absolute bottom-2 right-4" />
            </div>
          </div>
          <div className="px-1.5 pb-1.5 space-y-1">
            <div className="border border-blue-900 rounded-sm overflow-hidden">
              <div className="h-1.5 bg-blue-900" />
              <div className="h-1.5 bg-white border-t border-slate-200" />
              <div className="h-1.5 bg-slate-50 border-t border-slate-200" />
              <div className="h-1.5 bg-white border-t border-slate-200" />
            </div>
            <div className="flex items-center justify-between bg-slate-50 p-0.5">
              <div className="h-1.5 w-2/3 bg-red-200 rounded-sm" />
              <div className="w-3 h-3 bg-slate-300 border border-slate-400" />
            </div>
          </div>
        </div>
      );

    case 'compact-qr-field':
      return (
        <div className="w-full aspect-[210/297] bg-white border border-slate-300 rounded overflow-hidden flex flex-col select-none shadow-sm">
          <div className="bg-teal-700 px-2 py-1.5 flex items-center justify-between gap-1.5">
            <div className="space-y-1 flex-1">
              <div className="h-1 w-1/2 bg-teal-200 rounded-sm" />
              <div className="h-1.5 w-4/5 bg-white rounded-sm" />
              <div className="h-1.5 w-3/5 bg-teal-900/50 rounded-sm" />
            </div>
            <div className="w-5 h-5 bg-white rounded-sm p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-slate-800" />
            </div>
          </div>
          <div className="flex-1 p-1.5">
            <div className="w-full h-full bg-slate-100 border-2 border-teal-700 rounded relative flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
              <div className="w-2 h-2 rounded-full bg-orange-500 absolute top-3 left-3" />
              <div className="w-2 h-2 rounded-full bg-orange-500 absolute bottom-3 right-3" />
            </div>
          </div>
          <div className="px-1.5 pb-1.5 space-y-1">
            <div className="grid grid-cols-3 gap-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-4 border border-teal-500 rounded-sm bg-white p-0.5">
                  <div className="h-1 w-2/3 bg-teal-700 rounded-sm" />
                </div>
              ))}
            </div>
            <div className="h-2.5 bg-teal-50 border border-teal-200 rounded-sm" />
          </div>
        </div>
      );

    case 'classic-hazard':
    default:
      return (
        <div className="w-full aspect-[210/297] bg-white border border-slate-300 rounded overflow-hidden flex flex-col select-none shadow-sm">
          <div className="h-2 w-full hazard-stripes-red" />
          <div className="px-2 py-1.5 text-center space-y-0.5">
            <div className="h-2 w-3/4 mx-auto bg-slate-900 rounded-sm" />
            <div className="h-1 w-4/5 mx-auto bg-red-500 rounded-sm" />
          </div>
          <div className="flex-1 bg-slate-100 border-y-2 border-slate-900 relative flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white" />
            <div className="w-2 h-2 rounded-full bg-orange-500 border border-slate-900 absolute top-3 left-3" />
            <div className="w-2 h-2 rounded-full bg-orange-500 border border-slate-900 absolute bottom-3 right-4" />
          </div>
          <div className="p-1.5 bg-slate-50 space-y-1">
            <div className="h-1 w-1/2 bg-slate-700 rounded-sm" />
            <div className="grid grid-cols-3 gap-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-4 bg-white border border-slate-300 rounded-sm p-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-700" />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-0.5 border-t border-slate-200">
              <div className="h-1 w-2/3 bg-slate-400 rounded-sm" />
              <div className="w-2.5 h-2.5 bg-slate-300 border border-slate-400" />
            </div>
          </div>
          <div className="h-2 w-full hazard-stripes-red" />
        </div>
      );
  }
};
