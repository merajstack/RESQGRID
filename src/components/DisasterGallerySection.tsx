/** Disaster Field Gallery section showcasing diverse disaster scenarios via GSAP FlipGallery. */

import React from 'react';
import { FlipGallery, FlipItem } from './ui/flip-gallery';
import { Camera } from 'lucide-react';

const DISASTER_GALLERY_ITEMS: FlipItem[] = [
  {
    src: 'https://images.unsplash.com/photo-1661868668264-35233e0e0dac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    alt: 'Residents navigating through deep floodwaters on a city street',
    title: 'River & Urban Flood',
    note: 'Inundated approach corridors requiring boat and drone supply drops.',
  },
  {
    src: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    alt: 'Heavy storm cloud system gathering over coastal and river regions',
    title: 'Cyclone & Storm Surge',
    note: 'Severe rainfall cells escalating basin water levels past warning thresholds.',
  },
  {
    src: 'https://images.unsplash.com/photo-1600181957881-b96c42bc6fab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    alt: 'Wildfire smoke rising across dense forest canopy',
    title: 'Wildfire Smoke Zone',
    note: 'Thermal hazard corridors monitored for emergency airlift clearance.',
  },
  {
    src: 'https://images.unsplash.com/photo-1599522316015-cec257031c9c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    alt: 'Unstable mountain rock slope and terrain vulnerable to landslides',
    title: 'Landslide & Slope Failure',
    note: 'Hillside access roads blocked by debris requiring alternate routing.',
  },
  {
    src: 'https://images.unsplash.com/photo-1677233860259-ce1a8e0f8498?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    alt: 'Damaged urban building following structural collapse or earthquake',
    title: 'Structural Collapse',
    note: 'Urban rescue staging zone prioritized for medical and shelter kits.',
  },
];

export const DisasterGallerySection: React.FC = () => {
  return (
    <section
      aria-labelledby="disasters-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="disasters-heading" className="text-lg font-bold text-slate-900">
            Disaster Field Gallery & Hazard Visuals
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Interactive field reference across flood, cyclone, wildfire, landslide, and structural
            response zones
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
          <Camera className="w-3.5 h-3.5" />5 Active Disaster Profiles
        </span>
      </div>

      <FlipGallery items={DISASTER_GALLERY_ITEMS} interval={4.5} duration={0.9} />
    </section>
  );
};
