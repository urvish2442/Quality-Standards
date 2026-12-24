import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  GAUGE_LEAST_COUNT_MM,
  INCH_TO_MM,
  SPEC_UNIT,
  THREAD_TYPES,
} from "../../constants/threadDiameter.js";
import {
  calculateThreadDiameter,
  convertToOppositeUnit,
  convertValueToBothUnits,
  formatInch,
  formatMm,
  getCalculatedThreadHeightSpec,
  getConvertedNominalTolerance,
  getThreadHeightWarning,
  isMultipleOfLeastCount,
  stepThreadHeightValue,
} from "../threadDiameter.js";

const buildSpecs = ({
  major = { min: "1.4958", max: "1.5000", unit: SPEC_UNIT.INCH },
  minor = { min: "1.4240", max: "1.4400", unit: SPEC_UNIT.INCH },
  pitch = { min: "1.4492", max: "1.4652", unit: SPEC_UNIT.INCH },
} = {}) => ({ major, minor, pitch });

describe("threadDiameter conversions and constants", () => {
  it("converts gauge least count accurately", () => {
    assert.equal(GAUGE_LEAST_COUNT_MM, 0.0127);
  });

  it("converts values to both inch and mm", () => {
    const fromInch = convertValueToBothUnits("1.5", SPEC_UNIT.INCH);
    assert.ok(Math.abs(fromInch.mm - 38.1) < 1e-9);
    assert.equal(fromInch.inch, 1.5);

    const fromMm = convertValueToBothUnits("25.4", SPEC_UNIT.MM);
    assert.equal(fromMm.mm, 25.4);
    assert.ok(Math.abs(fromMm.inch - 1) < 1e-9);

    assert.equal(convertValueToBothUnits("", SPEC_UNIT.INCH), null);
  });

  it("converts to opposite unit and computes nominal ± tolerance", () => {
    const oppMm = convertToOppositeUnit("1.5000", SPEC_UNIT.INCH);
    assert.equal(oppMm.unit, SPEC_UNIT.MM);
    assert.ok(Math.abs(oppMm.value - 38.1) < 1e-9);

    const oppIn = convertToOppositeUnit("25.4", SPEC_UNIT.MM);
    assert.equal(oppIn.unit, SPEC_UNIT.INCH);
    assert.ok(Math.abs(oppIn.value - 1) < 1e-9);

    const nomTol = getConvertedNominalTolerance(
      "1.4958",
      "1.5000",
      SPEC_UNIT.INCH
    );
    assert.equal(nomTol.unit, SPEC_UNIT.MM);
    assert.equal(nomTol.nominal.toFixed(4), "38.0467");
    assert.equal(nomTol.tolerance.toFixed(4), "0.0533");
    assert.equal(
      getConvertedNominalTolerance("", "1.5000", SPEC_UNIT.INCH),
      null
    );
  });

  it("calculates thread height nominal and tolerance from major and minor specs", () => {
    const specs = buildSpecs();
    const result = getCalculatedThreadHeightSpec(
      specs.major,
      specs.minor,
      SPEC_UNIT.INCH
    );

    assert.equal(result.inputUnit, SPEC_UNIT.INCH);
    assert.equal(result.convertedUnit, SPEC_UNIT.MM);
    assert.ok(Math.abs(result.nominalInput - 0.03295) < 1e-9);
    assert.ok(Math.abs(result.toleranceInput - 0.00505) < 1e-9);
    assert.equal(result.nominalConverted.toFixed(4), "0.8369");
    assert.equal(result.toleranceConverted.toFixed(4), "0.1283");

    assert.equal(
      getCalculatedThreadHeightSpec(
        { min: "1.40", max: "1.41" },
        { min: "1.45", max: "1.46" },
        SPEC_UNIT.INCH
      ),
      null
    );
  });

  it("checks least count multiples safely", () => {
    assert.equal(isMultipleOfLeastCount(0.0325), true);
    assert.equal(isMultipleOfLeastCount(0.0005), true);
    assert.equal(isMultipleOfLeastCount(0.0015), true);
    assert.equal(isMultipleOfLeastCount(0), true);
    assert.equal(isMultipleOfLeastCount(0.0326), false);
    assert.equal(isMultipleOfLeastCount(0.00025), false);
    assert.equal(getThreadHeightWarning("0.0325"), null);
    assert.ok(getThreadHeightWarning("0.0326"));
  });

  it("steps thread height cleanly by 0.0005 inch without drift", () => {
    assert.equal(stepThreadHeightValue("", 1), "0.0005");
    assert.equal(stepThreadHeightValue("0.0010", 1), "0.0015");
    assert.equal(stepThreadHeightValue("0.0015", -1), "0.0010");
    assert.equal(stepThreadHeightValue("0.0000", -1), "0.0000");
    assert.equal(stepThreadHeightValue("0.0323", 1), "0.0325");
    assert.equal(stepThreadHeightValue("0.0323", -1), "0.0320");
  });
});

describe("external thread calculations", () => {
  it("calculates minor diameter accurately and returns PASS", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: "38.04666",
        threadHeightInch: "0.0325",
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "PASS");
    assert.equal(result.isPass, true);
    assert.equal(result.deviation, null);
    assert.equal(result.warnings.length, 0);

    const expectedMm = 38.04666 - 2 * 0.0325 * INCH_TO_MM;
    const expectedMeanMm = ((1.424 + 1.44) / 2) * INCH_TO_MM;
    const expectedWearMm = expectedMeanMm - expectedMm;
    assert.ok(Math.abs(result.calculated.mm - expectedMm) < 1e-12);
    assert.equal(formatMm(result.calculated.mm), "36.396");
    assert.equal(formatInch(result.calculated.inch), "1.432900");
    assert.ok(Math.abs(result.limits.meanMm - expectedMeanMm) < 1e-12);
    assert.ok(Math.abs(result.cncWear.mm - expectedWearMm) < 1e-12);
    assert.ok(Math.abs(result.cncWear.radialMm - expectedWearMm / 2) < 1e-12);
    assert.equal(result.cncWear.isOnMean, false);
    assert.equal(result.cncWear.direction, "cut_deeper");
  });

  it("returns zero CNC wear when external calculated diameter equals mean", () => {
    const meanMm = ((1.424 + 1.44) / 2) * INCH_TO_MM;
    const heightInch = 0.0325;
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(meanMm + 2 * heightInch * INCH_TO_MM),
        threadHeightInch: String(heightInch),
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.cncWear.isOnMean, true);
    assert.equal(result.cncWear.mm, 0);
    assert.equal(result.cncWear.direction, "none");
  });

  it("passes at exact minimum limit boundary", () => {
    const minorMinMm = 1.424 * INCH_TO_MM;
    const heightInch = 0.03;
    const observedMajorMm = minorMinMm + 2 * heightInch * INCH_TO_MM;

    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(observedMajorMm),
        threadHeightInch: String(heightInch),
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "PASS");
  });

  it("passes at exact maximum limit boundary", () => {
    const minorMaxMm = 1.44 * INCH_TO_MM;
    const heightInch = 0.03;
    const observedMajorMm = minorMaxMm + 2 * heightInch * INCH_TO_MM;

    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(observedMajorMm),
        threadHeightInch: String(heightInch),
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "PASS");
  });

  it("fails when below minimum limit and reports negative deviation", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs({
        minor: { min: "36.0000", max: "36.5000", unit: SPEC_UNIT.MM },
      }),
      observed: {
        diameterMm: "37.5000",
        threadHeightInch: "0.0325",
      },
    });

    const expectedMm = 37.5 - 2 * 0.0325 * INCH_TO_MM;
    assert.equal(result.isValid, true);
    assert.equal(result.status, "FAIL");
    assert.equal(result.deviation.nearestLimit, "min");
    assert.ok(result.deviation.mm < 0);
    assert.ok(Math.abs(result.deviation.mm - (expectedMm - 36.0)) < 1e-12);
    assert.ok(Math.abs(result.deviation.absMm - (36.0 - expectedMm)) < 1e-12);
  });

  it("fails when above maximum limit and reports positive deviation", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs({
        minor: { min: "36.0000", max: "36.5000", unit: SPEC_UNIT.MM },
      }),
      observed: {
        diameterMm: "38.5000",
        threadHeightInch: "0.0325",
      },
    });

    const expectedMm = 38.5 - 2 * 0.0325 * INCH_TO_MM;
    assert.equal(result.isValid, true);
    assert.equal(result.status, "FAIL");
    assert.equal(result.deviation.nearestLimit, "max");
    assert.ok(result.deviation.mm > 0);
    assert.ok(Math.abs(result.deviation.mm - (expectedMm - 36.5)) < 1e-12);
  });

  it("warns when thread height does not match least count but still calculates", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: "38.04666",
        threadHeightInch: "0.0326",
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.warnings.length, 1);
  });
});

describe("internal thread calculations", () => {
  it("calculates major diameter accurately and returns PASS", () => {
    const heightInch = 0.0325;
    const observedMinorMm = 36.39566;
    const expectedMajorMm = observedMinorMm + 2 * heightInch * INCH_TO_MM;
    const expectedMeanMm = ((1.4958 + 1.5) / 2) * INCH_TO_MM;
    const expectedWearMm = expectedMeanMm - expectedMajorMm;

    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(observedMinorMm),
        threadHeightInch: String(heightInch),
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "PASS");
    assert.equal(result.observed.label, "Observed Minor Diameter");
    assert.equal(result.calculated.label, "Calculated Major Diameter");
    assert.ok(Math.abs(result.calculated.mm - expectedMajorMm) < 1e-12);
    assert.ok(Math.abs(result.cncWear.mm - expectedWearMm) < 1e-12);
    assert.equal(result.cncWear.isOnMean, true);
    assert.equal(result.cncWear.direction, "none");
  });

  it("suggests positive X wear (cut deeper) when internal major is below mean", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs({
        major: { min: "38.0000", max: "38.1000", unit: SPEC_UNIT.MM },
      }),
      observed: {
        diameterMm: "36.3500",
        threadHeightInch: "0.0325",
      },
    });

    const expectedMajorMm = 36.35 + 2 * 0.0325 * INCH_TO_MM;
    const expectedWearMm = 38.05 - expectedMajorMm;
    assert.equal(result.isValid, true);
    assert.ok(result.cncWear.mm > 0);
    assert.ok(Math.abs(result.cncWear.mm - expectedWearMm) < 1e-12);
    assert.equal(result.cncWear.direction, "cut_deeper");
  });

  it("fails when below minimum limit for internal thread", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs({
        major: { min: "38.0000", max: "38.1000", unit: SPEC_UNIT.MM },
      }),
      observed: {
        diameterMm: "36.2000",
        threadHeightInch: "0.0325",
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "FAIL");
    assert.equal(result.deviation.nearestLimit, "min");
    assert.ok(result.deviation.mm < 0);
  });

  it("fails when above maximum limit for internal thread", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs({
        major: { min: "38.0000", max: "38.1000", unit: SPEC_UNIT.MM },
      }),
      observed: {
        diameterMm: "36.6000",
        threadHeightInch: "0.0325",
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.status, "FAIL");
    assert.equal(result.deviation.nearestLimit, "max");
    assert.ok(result.deviation.mm > 0);
  });

  it("passes at exact min and max boundaries for internal thread", () => {
    const minMm = 1.4958 * INCH_TO_MM;
    const maxMm = 1.5 * INCH_TO_MM;
    const heightInch = 0.0325;
    const twoHeightMm = 2 * heightInch * INCH_TO_MM;

    const minResult = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(minMm - twoHeightMm),
        threadHeightInch: String(heightInch),
      },
    });

    const maxResult = calculateThreadDiameter({
      threadType: THREAD_TYPES.INTERNAL,
      specs: buildSpecs(),
      observed: {
        diameterMm: String(maxMm - twoHeightMm),
        threadHeightInch: String(heightInch),
      },
    });

    assert.equal(minResult.status, "PASS");
    assert.equal(maxResult.status, "PASS");
  });
});

describe("validation", () => {
  it("rejects missing required inputs", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: {
        major: { min: "", max: "", unit: SPEC_UNIT.INCH },
        minor: { min: "", max: "", unit: SPEC_UNIT.INCH },
        pitch: { min: "", max: "", unit: SPEC_UNIT.INCH },
      },
      observed: { diameterMm: "", threadHeightInch: "" },
    });

    assert.equal(result.isValid, false);
    assert.ok(result.errors.length >= 4);
  });

  it("rejects negative values and min > max", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs({
        minor: { min: "1.5000", max: "1.4000", unit: SPEC_UNIT.INCH },
        pitch: { min: "-1", max: "1.4", unit: SPEC_UNIT.INCH },
      }),
      observed: { diameterMm: "-38", threadHeightInch: "-0.01" },
    });

    assert.equal(result.isValid, false);
    assert.ok(result.fieldErrors["minor.range"]);
    assert.ok(result.fieldErrors["pitch.min"]);
    assert.ok(result.fieldErrors["observed.diameterMm"]);
    assert.ok(result.fieldErrors["observed.threadHeightInch"]);
  });

  it("rejects impossible external minor diameter <= 0", () => {
    const result = calculateThreadDiameter({
      threadType: THREAD_TYPES.EXTERNAL,
      specs: buildSpecs(),
      observed: { diameterMm: "1", threadHeightInch: "0.5" },
    });

    assert.equal(result.isValid, false);
    assert.ok(result.fieldErrors["observed.threadHeightInch"]);
  });
});
