export const INCH_TO_MM = 25.4;

export const GAUGE_LEAST_COUNT_INCH = 0.0005;
export const GAUGE_LEAST_COUNT_MM = GAUGE_LEAST_COUNT_INCH * INCH_TO_MM;

export const THREAD_TYPES = {
  EXTERNAL: "external",
  INTERNAL: "internal",
};

export const THREAD_TYPE_OPTIONS = [
  {
    id: THREAD_TYPES.EXTERNAL,
    label: "External Thread",
    description: "Measure major diameter (MM) and thread height (inch)",
  },
  {
    id: THREAD_TYPES.INTERNAL,
    label: "Internal Thread",
    description: "Measure minor diameter (MM) and thread height (inch)",
  },
];

export const SPEC_UNIT = {
  INCH: "inch",
  MM: "mm",
};

export const UNIT_OPTIONS = [
  { value: SPEC_UNIT.INCH, label: "Inch" },
  { value: SPEC_UNIT.MM, label: "MM" },
];

export const SPEC_FIELDS = [
  {
    key: "major",
    label: "Major Diameter",
    requiredFor: THREAD_TYPES.INTERNAL,
  },
  {
    key: "minor",
    label: "Minor Diameter",
    requiredFor: THREAD_TYPES.EXTERNAL,
  },
  {
    key: "pitch",
    label: "Pitch Diameter",
    requiredFor: null,
  },
];

export const DEFAULT_SPECS = {
  major: { min: "", max: "", unit: SPEC_UNIT.INCH },
  minor: { min: "", max: "", unit: SPEC_UNIT.INCH },
  pitch: { min: "", max: "", unit: SPEC_UNIT.INCH },
};

export const DEFAULT_OBSERVED = {
  diameterMm: "",
  threadHeightInch: "",
};

export const MM_DISPLAY_DECIMALS = 3;
export const INCH_CALC_DECIMALS = 6;
export const INCH_SPEC_DECIMALS = 4;
export const HEIGHT_INCH_DECIMALS = 4;
