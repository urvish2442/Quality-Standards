"use client";

import NumberInput from "@/components/ui/NumberInput";
import WarningMessage from "@/features/calculator/components/WarningMessage";
import {
  GAUGE_LEAST_COUNT_INCH,
  THREAD_TYPES,
} from "@/features/calculator/constants/threadDiameter";
import { getThreadHeightWarning } from "@/features/calculator/utils/threadDiameter";

const ThreadDiameterObserved = ({
  threadType,
  observed,
  fieldErrors,
  onObservedChange,
}) => {
  const isExternal = threadType === THREAD_TYPES.EXTERNAL;
  const diameterLabel = isExternal
    ? "Observed Major Diameter (MM)"
    : "Observed Minor Diameter (MM)";

  const diameterError = fieldErrors["observed.diameterMm"];
  const heightError = fieldErrors["observed.threadHeightInch"];
  const heightWarning = getThreadHeightWarning(observed.threadHeightInch);

  return (
    <section className="border-border bg-surface w-full min-w-0 rounded-2xl border p-4 shadow-(--card-shadow) sm:p-6">
      <h3 className="font-(family-name:--font-sora) text-base font-semibold">
        3. Observed Measurements
      </h3>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-1 block text-sm font-medium">
            {diameterLabel}
          </span>
          <NumberInput
            step="any"
            value={observed.diameterMm}
            onChange={(event) =>
              onObservedChange("diameterMm", event.target.value)
            }
            className={`bg-background h-11 w-full rounded-xl border px-3 text-sm transition outline-none ${
              diameterError
                ? "border-error focus:border-error"
                : "border-border focus:border-primary"
            }`}
            placeholder={isExternal ? "e.g. 38.047" : "e.g. 36.396"}
            aria-invalid={Boolean(diameterError)}
          />
          {diameterError ? (
            <span className="text-error mt-1 block text-xs">
              {diameterError}
            </span>
          ) : null}
        </label>

        <label className="block min-w-0">
          <span className="mb-1 block text-sm font-medium">
            Observed Thread Height (Inch)
          </span>
          <NumberInput
            step={String(GAUGE_LEAST_COUNT_INCH)}
            value={observed.threadHeightInch}
            onChange={(event) =>
              onObservedChange("threadHeightInch", event.target.value)
            }
            className={`bg-background h-11 w-full rounded-xl border px-3 text-sm transition outline-none ${
              heightError
                ? "border-error focus:border-error"
                : "border-border focus:border-primary"
            }`}
            placeholder="e.g. 0.0325"
            aria-invalid={Boolean(heightError)}
          />
          {heightError ? (
            <span className="text-error mt-1 block text-xs">{heightError}</span>
          ) : null}
        </label>
      </div>

      {heightWarning ? (
        <WarningMessage className="mt-3">{heightWarning}</WarningMessage>
      ) : null}
    </section>
  );
};

export default ThreadDiameterObserved;
