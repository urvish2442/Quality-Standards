"use client";

import { CheckCircle2, SlidersHorizontal } from "lucide-react";
import UnitToggle from "@/features/calculator/components/UnitToggle";
import WarningMessage from "@/features/calculator/components/WarningMessage";
import {
  INCH_CALC_DECIMALS,
  MM_DISPLAY_DECIMALS,
  SPEC_UNIT,
  THREAD_TYPES,
} from "@/features/calculator/constants/threadDiameter";
import {
  formatHeightInch,
  formatInch,
  formatMm,
  formatSignedValue,
  formatSpecInch,
} from "@/features/calculator/utils/threadDiameter";

const ROW_TONES = {
  default: {
    container: "border-border bg-background",
    label: "text-muted",
    value: "text-foreground",
  },
  success: {
    container: "border-success/40 bg-success/10",
    label: "text-foreground font-semibold",
    value: "text-success",
  },
  error: {
    container: "border-error/40 bg-error/10",
    label: "text-foreground font-semibold",
    value: "text-error",
  },
};

const ResultRow = ({ label, valueText, tone = "default" }) => {
  const styles = ROW_TONES[tone] ?? ROW_TONES.default;

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 sm:px-3.5 ${styles.container}`}
    >
      <span className={`min-w-0 text-xs sm:text-sm ${styles.label}`}>
        {label}
      </span>
      <span
        className={`shrink-0 text-right font-mono text-sm font-semibold whitespace-nowrap ${styles.value}`}
      >
        {valueText}
      </span>
    </div>
  );
};

const getWearGuidance = (result) => {
  const { cncWear, threadType } = result;

  if (cncWear.isOnMean) {
    return "At mean dimension — no wear adjustment needed.";
  }

  const isExternal = threadType === THREAD_TYPES.EXTERNAL;
  const isPlus = cncWear.mm > 0;

  if (isExternal) {
    return isPlus
      ? "Add (+) X wear — back off (move outward)."
      : "Add (−) X wear — cut deeper (move inward).";
  }

  return isPlus
    ? "Add (+) X wear — cut deeper (move outward)."
    : "Add (−) X wear — back off (move inward).";
};

const ThreadDiameterResults = ({
  result,
  errors,
  isDirty,
  displayUnit = SPEC_UNIT.MM,
  onDisplayUnitChange,
}) => {
  const hasErrors = errors.length > 0;
  const resolvedUnit =
    displayUnit === SPEC_UNIT.INCH ? SPEC_UNIT.INCH : SPEC_UNIT.MM;
  const isInch = resolvedUnit === SPEC_UNIT.INCH;

  const formatDiameter = (mmValue, inchValue) =>
    isInch ? `${formatInch(inchValue)} in` : `${formatMm(mmValue)} mm`;

  const formatLimit = (mmValue, inchValue) =>
    isInch ? `${formatSpecInch(inchValue)} in` : `${formatMm(mmValue)} mm`;

  const formatHeight = (mmValue, inchValue) =>
    isInch ? `${formatHeightInch(inchValue)} in` : `${formatMm(mmValue)} mm`;

  return (
    <section className="border-border bg-surface flex h-full w-full min-w-0 flex-col rounded-2xl border p-4 shadow-(--card-shadow) sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-(family-name:--font-sora) text-base font-semibold">
          4. Results
        </h3>

        <UnitToggle
          value={resolvedUnit}
          onChange={onDisplayUnitChange}
          ariaLabel="Result unit"
        />
      </div>

      {hasErrors ? (
        <div
          role="alert"
          className="border-error/30 bg-error/10 text-error mt-4 rounded-xl border p-4 text-sm"
        >
          <p className="font-semibold">
            Please fix the following before calculating:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {!result && !hasErrors ? (
        <div className="border-border bg-background mt-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center">
          <p className="text-foreground text-sm font-semibold">
            Ready to calculate
          </p>
          <p className="text-muted mt-1 max-w-xs text-xs">
            Enter specification limits and observed measurements, then click{" "}
            <span className="text-foreground font-semibold">Calculate</span> to
            view the CNC wear offset to hit mean dimension.
          </p>
        </div>
      ) : null}

      {result ? (
        <div className="mt-4 flex flex-col gap-4">
          {isDirty ? (
            <WarningMessage>
              Inputs were modified. Click{" "}
              <span className="font-semibold">Calculate</span> to update the
              result.
            </WarningMessage>
          ) : null}

          <div
            role="status"
            className={`rounded-xl border p-4 ${
              result.cncWear.isOnMean
                ? "border-success/40 bg-success/10 text-success"
                : "border-primary/40 bg-primary-soft/45 text-primary"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.12em] uppercase">
                  CNC Wear Offset (to Mean)
                </p>
                <p className="mt-1 font-(family-name:--font-sora) font-mono text-2xl font-bold tracking-tight sm:text-3xl">
                  {isInch
                    ? `${formatSignedValue(result.cncWear.inch, INCH_CALC_DECIMALS)} in`
                    : `${formatSignedValue(result.cncWear.mm, MM_DISPLAY_DECIMALS)} mm`}
                </p>
              </div>
              {result.cncWear.isOnMean ? (
                <CheckCircle2 className="h-8 w-8 shrink-0" aria-hidden="true" />
              ) : (
                <SlidersHorizontal
                  className="h-8 w-8 shrink-0"
                  aria-hidden="true"
                />
              )}
            </div>

            <p className="text-foreground mt-2 text-xs font-medium">
              {getWearGuidance(result)}
            </p>
            <p className="text-muted mt-1 font-mono text-[11px]">
              Radial (per side):{" "}
              {isInch
                ? `${formatSignedValue(result.cncWear.radialInch, INCH_CALC_DECIMALS)} in`
                : `${formatSignedValue(result.cncWear.radialMm, MM_DISPLAY_DECIMALS)} mm`}
            </p>
          </div>

          {result.warnings.map((warning) => (
            <WarningMessage key={warning}>{warning}</WarningMessage>
          ))}

          <div className="flex flex-col gap-2">
            <ResultRow
              label={result.observed.label}
              valueText={formatDiameter(
                result.observed.diameterMm,
                result.observed.diameterInch
              )}
            />
            <ResultRow
              label="Observed Thread Height"
              valueText={formatHeight(
                result.observed.threadHeightMm,
                result.observed.threadHeightInch
              )}
            />
            <ResultRow
              label={result.calculated.label}
              valueText={formatDiameter(
                result.calculated.mm,
                result.calculated.inch
              )}
              tone={result.isPass ? "success" : "error"}
            />
            <ResultRow
              label={`${result.limits.label} Mean (Target)`}
              valueText={formatDiameter(
                result.limits.meanMm,
                result.limits.meanInch
              )}
            />
            <ResultRow
              label={`${result.limits.label} Minimum Limit`}
              valueText={formatLimit(
                result.limits.minMm,
                result.limits.minInch
              )}
            />
            <ResultRow
              label={`${result.limits.label} Maximum Limit`}
              valueText={formatLimit(
                result.limits.maxMm,
                result.limits.maxInch
              )}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ThreadDiameterResults;
