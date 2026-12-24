"use client";

import { UNIT_OPTIONS } from "@/features/calculator/constants/threadDiameter";

const UnitToggle = ({ value, onChange, ariaLabel = "Select unit" }) => {
  return (
    <div
      className="border-border bg-background inline-flex rounded-xl border p-0.5"
      role="group"
      aria-label={ariaLabel}
    >
      {UNIT_OPTIONS.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange?.(option.value)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted hover:bg-primary-soft hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default UnitToggle;
