"use client";

import { useMemo, useState } from "react";
import { ChevronDown, FolderOpen, Search, Trash2 } from "lucide-react";
import {
  SPEC_UNIT,
  THREAD_TYPES,
} from "@/features/calculator/constants/threadDiameter";

const buildSpecSummary = (profile) => {
  const unitLabel = profile.specUnit === SPEC_UNIT.MM ? "mm" : "in";
  const targetKey =
    profile.threadType === THREAD_TYPES.INTERNAL ? "major" : "minor";
  const targetLabel = targetKey === "major" ? "Major" : "Minor";
  const minVal = profile.specs?.[targetKey]?.min;
  const maxVal = profile.specs?.[targetKey]?.max;

  if (!minVal && !maxVal) {
    return "No limits saved";
  }

  return `${targetLabel}: ${minVal || "—"}–${maxVal || "—"} ${unitLabel}`;
};

const ThreadDiameterSavedProfiles = ({
  profiles = [],
  activeProfileId,
  onLoad,
  onDelete,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [query, setQuery] = useState("");

  const filteredProfiles = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    if (!trimmed) {
      return profiles;
    }

    return profiles.filter((profile) =>
      profile.name.toLowerCase().includes(trimmed)
    );
  }, [profiles, query]);

  if (profiles.length === 0) {
    return null;
  }

  return (
    <section className="border-border bg-surface w-full min-w-0 rounded-2xl border shadow-(--card-shadow)">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="hover:bg-primary-soft/20 flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition sm:px-6 sm:py-4"
      >
        <div className="flex items-center gap-2.5">
          <FolderOpen
            className="text-primary h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span className="font-(family-name:--font-sora) text-sm font-semibold sm:text-base">
            Saved Threads
          </span>
          <span className="bg-primary-soft text-primary rounded-full px-2 py-0.5 text-xs font-semibold">
            {profiles.length}
          </span>
        </div>
        <ChevronDown
          className={`text-muted h-4 w-4 shrink-0 transition-transform duration-200 ${
            isOpen ? "text-primary rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div className="border-border border-t px-4 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-5">
          {profiles.length >= 4 ? (
            <div className="relative mb-3">
              <Search
                className="text-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search saved thread name..."
                aria-label="Search saved thread profiles"
                className="border-border bg-background focus:border-primary h-10 w-full rounded-xl border pr-3 pl-9 text-sm transition outline-none"
              />
            </div>
          ) : null}

          {filteredProfiles.length === 0 ? (
            <p className="text-muted py-3 text-center text-xs">
              No saved threads match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProfiles.map((profile) => {
                const isActive = profile.id === activeProfileId;
                const isInternal = profile.threadType === THREAD_TYPES.INTERNAL;

                return (
                  <div
                    key={profile.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                      isActive
                        ? "border-primary bg-primary-soft/35"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onLoad(profile.id)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <span className="text-foreground block truncate text-sm font-semibold">
                        {profile.name}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="bg-surface border-border text-muted rounded-full border px-2 py-0.5 font-medium">
                          {isInternal ? "Internal" : "External"}
                        </span>
                        <span className="text-muted font-mono">
                          {buildSpecSummary(profile)}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(profile.id)}
                      aria-label={`Delete ${profile.name}`}
                      className="text-muted hover:bg-error/10 hover:text-error flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
};

export default ThreadDiameterSavedProfiles;
