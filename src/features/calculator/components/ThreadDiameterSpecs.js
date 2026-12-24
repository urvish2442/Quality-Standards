"use client";

import { Fragment, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import NumberInput from "@/components/ui/NumberInput";
import UnitToggle from "@/features/calculator/components/UnitToggle";
import {
  INCH_SPEC_DECIMALS,
  MM_DISPLAY_DECIMALS,
  SPEC_FIELDS,
  SPEC_UNIT,
} from "@/features/calculator/constants/threadDiameter";
import {
  convertToOppositeUnit,
  getCalculatedThreadHeightSpec,
  getConvertedNominalTolerance,
} from "@/features/calculator/utils/threadDiameter";

const getPrecision = (unit) =>
  unit === SPEC_UNIT.MM ? MM_DISPLAY_DECIMALS : INCH_SPEC_DECIMALS;

const formatOpposite = (converted) => {
  if (!converted) {
    return "—";
  }

  const digits = getPrecision(converted.unit);
  return `${converted.value.toFixed(digits)} ${converted.unit === SPEC_UNIT.MM ? "mm" : "in"}`;
};

const formatNominalTol = (summary) => {
  if (!summary) {
    return "—";
  }

  const digits = getPrecision(summary.unit);
  const unitLabel = summary.unit === SPEC_UNIT.MM ? "mm" : "in";
  return `${summary.nominal.toFixed(digits)} ± ${summary.tolerance.toFixed(digits)} ${unitLabel}`;
};

const SpecGroupRows = ({
  field,
  spec,
  unit,
  isRequired,
  fieldErrors,
  onSpecChange,
}) => {
  const maxConverted = convertToOppositeUnit(spec.max, unit);
  const minConverted = convertToOppositeUnit(spec.min, unit);
  const nomTol = getConvertedNominalTolerance(spec.min, spec.max, unit);

  const maxError = fieldErrors[`${field.key}.max`];
  const minError = fieldErrors[`${field.key}.min`];
  const rangeError = fieldErrors[`${field.key}.range`];
  const shortLabel = field.label.replace(" Diameter", "");
  const isInch = unit === SPEC_UNIT.INCH;

  const rowClass = isRequired ? "bg-primary-soft/15" : "";

  const rows = [
    {
      bound: "max",
      label: `${shortLabel} Max`,
      value: spec.max,
      converted: maxConverted,
      error: maxError,
      placeholder: isInch ? "1.5000" : "38.100",
    },
    {
      bound: "min",
      label: `${shortLabel} Min`,
      value: spec.min,
      converted: minConverted,
      error: minError,
      placeholder: isInch ? "1.4958" : "37.993",
    },
  ];

  return (
    <Fragment>
      {rows.map((row, index) => (
        <tr
          key={`${field.key}-${row.bound}`}
          className={`border-border/70 border-t align-middle ${rowClass}`}
        >
          <td className="px-2 py-2 text-xs font-medium whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span>{row.label}</span>
              {isRequired && index === 0 ? (
                <span
                  title="Required for inspection check"
                  className="bg-primary inline-block h-1.5 w-1.5 rounded-full"
                  aria-label="Required"
                />
              ) : null}
            </span>
          </td>

          <td className="min-w-[104px] px-2 py-1.5 sm:min-w-[130px] sm:px-3 sm:py-2">
            <NumberInput
              step="any"
              value={row.value}
              onChange={(event) =>
                onSpecChange(field.key, row.bound, event.target.value)
              }
              aria-label={`${field.label} ${row.bound === "max" ? "maximum" : "minimum"}`}
              aria-invalid={Boolean(row.error || rangeError)}
              placeholder={row.placeholder}
              className={`bg-background h-10 w-full rounded-lg border px-2 font-mono text-sm transition outline-none sm:px-2.5 ${
                row.error || rangeError
                  ? "border-error focus:border-error"
                  : "border-border focus:border-primary"
              }`}
            />
            {row.error ? (
              <span className="text-error mt-1 block text-[11px]">
                {row.error}
              </span>
            ) : null}
          </td>

          <td className="text-foreground px-2 py-2 font-mono text-xs whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
            {formatOpposite(row.converted)}
          </td>

          {index === 0 ? (
            <td
              rowSpan={2}
              className="border-border/70 text-primary border-l px-2 py-2 text-center font-mono text-xs font-semibold whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm"
            >
              {formatNominalTol(nomTol)}
            </td>
          ) : null}
        </tr>
      ))}

      {rangeError ? (
        <tr className={rowClass}>
          <td colSpan={4} className="text-error px-3 pb-2 text-xs">
            {rangeError}
          </td>
        </tr>
      ) : null}
    </Fragment>
  );
};

const ThreadDiameterSpecs = ({
  threadType,
  specUnit = SPEC_UNIT.INCH,
  specs,
  fieldErrors,
  onSpecUnitChange,
  onSpecChange,
}) => {
  const [isPitchOpen, setIsPitchOpen] = useState(false);

  const hasPitchError = Boolean(
    fieldErrors["pitch.min"] ||
    fieldErrors["pitch.max"] ||
    fieldErrors["pitch.range"]
  );

  useEffect(() => {
    if (hasPitchError) {
      setIsPitchOpen(true);
    }
  }, [hasPitchError]);

  const resolvedUnit =
    specUnit === SPEC_UNIT.MM ? SPEC_UNIT.MM : SPEC_UNIT.INCH;
  const inputUnitLabel = resolvedUnit === SPEC_UNIT.INCH ? "in" : "mm";
  const convertedUnit =
    resolvedUnit === SPEC_UNIT.INCH ? SPEC_UNIT.MM : SPEC_UNIT.INCH;
  const convertedUnitLabel = convertedUnit === SPEC_UNIT.MM ? "mm" : "in";
  const inputPrecision = getPrecision(resolvedUnit);
  const convertedPrecision = getPrecision(convertedUnit);

  const primaryFields = SPEC_FIELDS.filter((field) => field.key !== "pitch");
  const pitchField = SPEC_FIELDS.find((field) => field.key === "pitch");
  const pitchSpec = specs.pitch;
  const threadHeightSpec = getCalculatedThreadHeightSpec(
    specs.major,
    specs.minor,
    resolvedUnit
  );
  const pitchSummary =
    pitchSpec.min || pitchSpec.max
      ? `${pitchSpec.max || "—"} / ${pitchSpec.min || "—"} ${inputUnitLabel}`
      : "Optional";

  return (
    <section className="border-border bg-surface w-full min-w-0 rounded-2xl border p-4 shadow-(--card-shadow) sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-(family-name:--font-sora) text-base font-semibold">
            2. Thread Specifications
          </h3>
          <p className="text-muted mt-1 text-xs">
            Required row for check is marked with a dot.
          </p>
        </div>

        <UnitToggle
          value={resolvedUnit}
          onChange={onSpecUnitChange}
          ariaLabel="Specification unit for major, minor, and pitch"
        />
      </div>

      <div className="border-border mt-4 w-full min-w-0 overflow-x-auto rounded-xl border">
        <table className="w-full border-collapse text-left">
          <thead className="bg-background text-muted text-[11px] font-semibold tracking-[0.05em] uppercase sm:text-xs">
            <tr>
              <th className="px-2 py-2 whitespace-nowrap sm:px-3 sm:py-2.5">
                Parameter
              </th>
              <th className="px-2 py-2 whitespace-nowrap sm:px-3 sm:py-2.5">
                Input ({inputUnitLabel})
              </th>
              <th className="px-2 py-2 whitespace-nowrap sm:px-3 sm:py-2.5">
                Conv. ({convertedUnitLabel})
              </th>
              <th className="border-border/70 border-l px-2 py-2 text-center whitespace-nowrap sm:px-3 sm:py-2.5">
                Nominal ± Tol ({convertedUnitLabel})
              </th>
            </tr>
          </thead>

          <tbody>
            {primaryFields.map((field) => (
              <SpecGroupRows
                key={field.key}
                field={field}
                spec={specs[field.key]}
                unit={resolvedUnit}
                isRequired={field.requiredFor === threadType}
                fieldErrors={fieldErrors}
                onSpecChange={onSpecChange}
              />
            ))}

            <tr className="border-border/70 bg-background/40 border-t align-middle">
              <td className="px-2 py-2 text-xs font-semibold whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
                Thread Height
              </td>
              <td className="text-foreground px-2 py-2 font-mono text-xs whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
                {threadHeightSpec
                  ? `${threadHeightSpec.nominalInput.toFixed(inputPrecision)} ${inputUnitLabel}`
                  : "—"}
              </td>
              <td className="text-foreground px-2 py-2 font-mono text-xs whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
                {threadHeightSpec
                  ? `${threadHeightSpec.nominalConverted.toFixed(convertedPrecision)} ${convertedUnitLabel}`
                  : "—"}
              </td>
              <td className="border-border/70 text-primary border-l px-2 py-2 text-center font-mono text-xs font-semibold whitespace-nowrap sm:px-3 sm:py-2.5 sm:text-sm">
                {threadHeightSpec
                  ? `${threadHeightSpec.nominalConverted.toFixed(convertedPrecision)} ${convertedUnitLabel}`
                  : "—"}
              </td>
            </tr>

            {pitchField ? (
              <Fragment>
                <tr className="border-border/70 bg-background/60 border-t">
                  <td colSpan={4} className="p-0">
                    <button
                      type="button"
                      aria-expanded={isPitchOpen}
                      onClick={() => setIsPitchOpen((prev) => !prev)}
                      className="hover:bg-primary-soft/20 flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left transition"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-semibold">
                        <span>Pitch Diameter</span>
                        <span
                          className={`text-[11px] font-medium ${
                            hasPitchError
                              ? "text-error font-semibold"
                              : "text-muted"
                          }`}
                        >
                          {hasPitchError ? "Check errors" : pitchSummary}
                        </span>
                      </span>
                      <ChevronDown
                        className={`text-muted h-4 w-4 shrink-0 transition-transform duration-200 ${
                          isPitchOpen ? "text-primary rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </td>
                </tr>

                {isPitchOpen ? (
                  <SpecGroupRows
                    field={pitchField}
                    spec={pitchSpec}
                    unit={resolvedUnit}
                    isRequired={false}
                    fieldErrors={fieldErrors}
                    onSpecChange={onSpecChange}
                  />
                ) : null}
              </Fragment>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ThreadDiameterSpecs;
