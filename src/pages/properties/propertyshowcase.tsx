"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import PropertyCard from "./propertycard";
import PropertyModal from "./propertymodal";
import { PROPERTIES } from "./propertiesdata";

export default function PropertyShowcase() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const selectedProperty = PROPERTIES.find((property) => property.id === selectedId);

  const toggleSaved = (id: string) => {
    setSavedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section
      id="properties"
      className="bg-brand-dark px-5 py-16 text-bg-ivory sm:px-8 md:py-24"
      aria-labelledby="properties-title"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-champagne">
            Featured properties
          </p>
          <h2 id="properties-title" className="text-4xl leading-tight tracking-tight md:text-6xl">
            Find a place to <span className="italic text-accent-champagne">call home.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-bg-ivory/65 md:text-base">
            Explore current listings and open a property to see its details or request a viewing.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROPERTIES.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              saved={savedIds.has(property.id)}
              onToggleSave={toggleSaved}
              onOpen={setSelectedId}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedProperty && (
          <PropertyModal
            key={selectedProperty.id}
            property={selectedProperty}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
