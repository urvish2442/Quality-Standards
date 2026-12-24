import {
  GAUGE_LEAST_COUNT_INCH,
  HEIGHT_INCH_DECIMALS,
  INCH_CALC_DECIMALS,
  INCH_SPEC_DECIMALS,
  INCH_TO_MM,
  MM_DISPLAY_DECIMALS,
  SPEC_FIELDS,
  SPEC_UNIT,
  THREAD_TYPES,
} from "../constants/threadDiameter.js";

const COMPARISON_EPSILON = 1e-9;
const LEAST_COUNT_EPSILON = 1e-7;
const LEAST_COUNT_SCALE = Math.round(1 / GAUGE_LEAST_COUNT_INCH);

export const parseFiniteNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const trimmed = String(value).trim();

  if (
    trimmed === "" ||
    trimmed === "-" ||
    trimmed === "." ||
    trimmed === "-."
  ) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

export const toMm = (value, unit) => {
  return unit === SPEC_UNIT.INCH ? value * INCH_TO_MM : value;
};

export const toInch = (value, unit) => {
  return unit === SPEC_UNIT.MM ? value / INCH_TO_MM : value;
};

export const convertValueToBothUnits = (rawValue, unit) => {
  const num = parseFiniteNumber(rawValue);

  if (num === null) {
    return null;
  }

  return {
    mm: toMm(num, unit),
    inch: toInch(num, unit),
  };
};

export const convertToOppositeUnit = (rawValue, inputUnit) => {
  const num = parseFiniteNumber(rawValue);

  if (num === null) {
    return null;
  }

  if (inputUnit === SPEC_UNIT.INCH) {
    return { value: toMm(num, SPEC_UNIT.INCH), unit: SPEC_UNIT.MM };
  }

  return { value: toInch(num, SPEC_UNIT.MM), unit: SPEC_UNIT.INCH };
};

export const getConvertedNominalTolerance = (minRaw, maxRaw, inputUnit) => {
  const minConverted = convertToOppositeUnit(minRaw, inputUnit);
  const maxConverted = convertToOppositeUnit(maxRaw, inputUnit);

  if (!minConverted || !maxConverted) {
    return null;
  }

  const nominal = (minConverted.value + maxConverted.value) / 2;
  const tolerance = Math.abs(maxConverted.value - minConverted.value) / 2;

  return {
    unit: minConverted.unit,
    nominal,
    tolerance,
  };
};

export const getCalculatedThreadHeightSpec = (
  majorSpec,
  minorSpec,
  inputUnit
) => {
  const majorMax = parseFiniteNumber(majorSpec?.max);
  const majorMin = parseFiniteNumber(majorSpec?.min);
  const minorMax = parseFiniteNumber(minorSpec?.max);
  const minorMin = parseFiniteNumber(minorSpec?.min);

  if (
    majorMax === null ||
    majorMin === null ||
    minorMax === null ||
    minorMin === null
  ) {
    return null;
  }

  const heightMax = (majorMax - minorMin) / 2;
  const heightMin = (majorMin - minorMax) / 2;
  const nominalInput = (heightMax + heightMin) / 2;
  const toleranceInput = Math.abs(heightMax - heightMin) / 2;

  if (nominalInput < 0) {
    return null;
  }

  const isInchInput = inputUnit === SPEC_UNIT.INCH;
  const convertedUnit = isInchInput ? SPEC_UNIT.MM : SPEC_UNIT.INCH;
  const factor = isInchInput ? INCH_TO_MM : 1 / INCH_TO_MM;

  return {
    inputUnit,
    convertedUnit,
    nominalInput,
    toleranceInput,
    nominalConverted: nominalInput * factor,
    toleranceConverted: toleranceInput * factor,
    minInput: heightMin,
    maxInput: heightMax,
  };
};

export const isMultipleOfLeastCount = (heightInch) => {
  if (!Number.isFinite(heightInch) || heightInch < 0) {
    return false;
  }

  const steps = heightInch * LEAST_COUNT_SCALE;
  return Math.abs(steps - Math.round(steps)) <= LEAST_COUNT_EPSILON;
};

export const getThreadHeightWarning = (rawHeightInch) => {
  const parsed = parseFiniteNumber(rawHeightInch);

  if (parsed === null || parsed < 0) {
    return null;
  }

  if (!isMultipleOfLeastCount(parsed)) {
    return `Entered value (${parsed}) does not align with the gauge least count of ${GAUGE_LEAST_COUNT_INCH} inch.`;
  }

  return null;
};

export const stepThreadHeightValue = (rawHeightInch, direction) => {
  const current = parseFiniteNumber(rawHeightInch) ?? 0;
  const currentSteps = current * LEAST_COUNT_SCALE;
  const baseSteps =
    direction > 0
      ? Math.floor(currentSteps + LEAST_COUNT_EPSILON) + 1
      : Math.ceil(currentSteps - LEAST_COUNT_EPSILON) - 1;
  const nextSteps = Math.max(0, baseSteps);
  return (nextSteps / LEAST_COUNT_SCALE).toFixed(HEIGHT_INCH_DECIMALS);
};

export const formatMm = (value, digits = MM_DISPLAY_DECIMALS) => {
  if (!Number.isFinite(value)) {
    return "—";
  }

  return value.toFixed(digits);
};

export const formatInch = (value, digits = INCH_CALC_DECIMALS) => {
  if (!Number.isFinite(value)) {
    return "—";
  }

  return value.toFixed(digits);
};

export const formatSpecInch = (value) => formatInch(value, INCH_SPEC_DECIMALS);

export const formatHeightInch = (value) =>
  formatInch(value, HEIGHT_INCH_DECIMALS);

export const formatSignedValue = (value, digits) => {
  if (!Number.isFinite(value)) {
    return "—";
  }

  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value.toFixed(digits)}`;
};

export const validateThreadDiameterInputs = ({
  threadType,
  specs,
  observed,
}) => {
  const errors = [];
  const fieldErrors = {};
  const isExternal = threadType === THREAD_TYPES.EXTERNAL;
  const targetKey = isExternal ? "minor" : "major";

  SPEC_FIELDS.forEach((field) => {
    const spec = specs?.[field.key] ?? {};
    const hasMinRaw =
      spec.min !== "" && spec.min !== null && spec.min !== undefined;
    const hasMaxRaw =
      spec.max !== "" && spec.max !== null && spec.max !== undefined;
    const minVal = parseFiniteNumber(spec.min);
    const maxVal = parseFiniteNumber(spec.max);
    const isTarget = field.key === targetKey;

    if (isTarget) {
      if (!hasMinRaw || minVal === null) {
        const msg = `${field.label} minimum limit is required.`;
        fieldErrors[`${field.key}.min`] = msg;
        errors.push(msg);
      } else if (minVal < 0) {
        const msg = `${field.label} minimum limit cannot be negative.`;
        fieldErrors[`${field.key}.min`] = msg;
        errors.push(msg);
      }

      if (!hasMaxRaw || maxVal === null) {
        const msg = `${field.label} maximum limit is required.`;
        fieldErrors[`${field.key}.max`] = msg;
        errors.push(msg);
      } else if (maxVal < 0) {
        const msg = `${field.label} maximum limit cannot be negative.`;
        fieldErrors[`${field.key}.max`] = msg;
        errors.push(msg);
      }
    } else {
      if (hasMinRaw && minVal === null) {
        const msg = `${field.label} minimum limit must be a valid number.`;
        fieldErrors[`${field.key}.min`] = msg;
        errors.push(msg);
      } else if (minVal !== null && minVal < 0) {
        const msg = `${field.label} minimum limit cannot be negative.`;
        fieldErrors[`${field.key}.min`] = msg;
        errors.push(msg);
      }

      if (hasMaxRaw && maxVal === null) {
        const msg = `${field.label} maximum limit must be a valid number.`;
        fieldErrors[`${field.key}.max`] = msg;
        errors.push(msg);
      } else if (maxVal !== null && maxVal < 0) {
        const msg = `${field.label} maximum limit cannot be negative.`;
        fieldErrors[`${field.key}.max`] = msg;
        errors.push(msg);
      }
    }

    if (
      minVal !== null &&
      maxVal !== null &&
      minVal >= 0 &&
      maxVal >= 0 &&
      minVal > maxVal + COMPARISON_EPSILON
    ) {
      const msg = `${field.label} minimum cannot be greater than maximum.`;
      fieldErrors[`${field.key}.range`] = msg;
      errors.push(msg);
    }
  });

  const observedDiaLabel = isExternal
    ? "Observed Major Diameter (MM)"
    : "Observed Minor Diameter (MM)";
  const observedDiaRaw = observed?.diameterMm;
  const hasObservedDia =
    observedDiaRaw !== "" &&
    observedDiaRaw !== null &&
    observedDiaRaw !== undefined;
  const observedDiaMm = parseFiniteNumber(observedDiaRaw);

  if (!hasObservedDia || observedDiaMm === null) {
    const msg = `${observedDiaLabel} is required.`;
    fieldErrors["observed.diameterMm"] = msg;
    errors.push(msg);
  } else if (observedDiaMm <= 0) {
    const msg = `${observedDiaLabel} must be greater than 0.`;
    fieldErrors["observed.diameterMm"] = msg;
    errors.push(msg);
  }

  const heightRaw = observed?.threadHeightInch;
  const hasHeight =
    heightRaw !== "" && heightRaw !== null && heightRaw !== undefined;
  const heightInch = parseFiniteNumber(heightRaw);

  if (!hasHeight || heightInch === null) {
    const msg = "Observed Thread Height (Inch) is required.";
    fieldErrors["observed.threadHeightInch"] = msg;
    errors.push(msg);
  } else if (heightInch < 0) {
    const msg = "Observed Thread Height (Inch) cannot be negative.";
    fieldErrors["observed.threadHeightInch"] = msg;
    errors.push(msg);
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors,
  };
};

export const calculateThreadDiameter = ({ threadType, specs, observed }) => {
  const isExternal = threadType === THREAD_TYPES.EXTERNAL;
  const validation = validateThreadDiameterInputs({
    threadType,
    specs,
    observed,
  });

  if (!validation.isValid) {
    return {
      isValid: false,
      errors: validation.errors,
      fieldErrors: validation.fieldErrors,
      warnings: [],
    };
  }

  const observedDiameterMm = parseFiniteNumber(observed.diameterMm);
  const threadHeightInch = parseFiniteNumber(observed.threadHeightInch);
  const threadHeightMm = threadHeightInch * INCH_TO_MM;

  const targetKey = isExternal ? "minor" : "major";
  const targetSpec = specs[targetKey];
  const targetMinMm = toMm(parseFiniteNumber(targetSpec.min), targetSpec.unit);
  const targetMaxMm = toMm(parseFiniteNumber(targetSpec.max), targetSpec.unit);

  const calculatedMm = isExternal
    ? observedDiameterMm - 2 * threadHeightMm
    : observedDiameterMm + 2 * threadHeightMm;

  if (calculatedMm <= 0) {
    const msg =
      "Calculated diameter must be greater than 0. Check observed diameter and thread height.";
    return {
      isValid: false,
      errors: [msg],
      fieldErrors: { "observed.threadHeightInch": msg },
      warnings: [],
    };
  }

  const observedDiameterInch = observedDiameterMm / INCH_TO_MM;
  const calculatedInch = calculatedMm / INCH_TO_MM;
  const targetMinInch = targetMinMm / INCH_TO_MM;
  const targetMaxInch = targetMaxMm / INCH_TO_MM;
  const targetMeanMm = (targetMinMm + targetMaxMm) / 2;
  const targetMeanInch = targetMeanMm / INCH_TO_MM;

  const wearMm = targetMeanMm - calculatedMm;
  const wearInch = wearMm / INCH_TO_MM;
  const isOnMean = Math.abs(wearMm) <= COMPARISON_EPSILON;
  const radialMm = wearMm / 2;
  const radialInch = radialMm / INCH_TO_MM;

  let wearDirection = "none";

  if (!isOnMean) {
    if (isExternal) {
      wearDirection = wearMm < 0 ? "cut_deeper" : "back_off";
    } else {
      wearDirection = wearMm > 0 ? "cut_deeper" : "back_off";
    }
  }

  const isBelowMin = calculatedMm < targetMinMm - COMPARISON_EPSILON;
  const isAboveMax = calculatedMm > targetMaxMm + COMPARISON_EPSILON;
  const isPass = !isBelowMin && !isAboveMax;

  let deviation = null;

  if (isBelowMin) {
    const mm = calculatedMm - targetMinMm;
    deviation = {
      nearestLimit: "min",
      mm,
      inch: mm / INCH_TO_MM,
      absMm: Math.abs(mm),
      absInch: Math.abs(mm / INCH_TO_MM),
    };
  } else if (isAboveMax) {
    const mm = calculatedMm - targetMaxMm;
    deviation = {
      nearestLimit: "max",
      mm,
      inch: mm / INCH_TO_MM,
      absMm: Math.abs(mm),
      absInch: Math.abs(mm / INCH_TO_MM),
    };
  }

  const warnings = [];
  const heightWarning = getThreadHeightWarning(observed.threadHeightInch);

  if (heightWarning) {
    warnings.push(heightWarning);
  }

  return {
    isValid: true,
    errors: [],
    fieldErrors: {},
    warnings,
    threadType,
    status: isPass ? "PASS" : "FAIL",
    isPass,
    observed: {
      label: isExternal ? "Observed Major Diameter" : "Observed Minor Diameter",
      diameterMm: observedDiameterMm,
      diameterInch: observedDiameterInch,
      threadHeightInch,
      threadHeightMm,
    },
    calculated: {
      label: isExternal
        ? "Calculated Minor Diameter"
        : "Calculated Major Diameter",
      mm: calculatedMm,
      inch: calculatedInch,
    },
    limits: {
      label: isExternal ? "Minor Diameter" : "Major Diameter",
      minMm: targetMinMm,
      minInch: targetMinInch,
      maxMm: targetMaxMm,
      maxInch: targetMaxInch,
      meanMm: targetMeanMm,
      meanInch: targetMeanInch,
    },
    cncWear: {
      mm: isOnMean ? 0 : wearMm,
      inch: isOnMean ? 0 : wearInch,
      radialMm: isOnMean ? 0 : radialMm,
      radialInch: isOnMean ? 0 : radialInch,
      isOnMean,
      direction: wearDirection,
    },
    deviation,
  };
};
