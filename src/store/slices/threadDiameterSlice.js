import { createSlice } from "@reduxjs/toolkit";
import {
  DEFAULT_OBSERVED,
  DEFAULT_SPECS,
  SPEC_UNIT,
  THREAD_TYPES,
} from "@/features/calculator/constants/threadDiameter";

const createDefaultFormState = () => ({
  threadName: "",
  activeProfileId: null,
  threadType: THREAD_TYPES.EXTERNAL,
  specUnit: SPEC_UNIT.INCH,
  resultUnit: SPEC_UNIT.MM,
  specs: {
    major: { ...DEFAULT_SPECS.major },
    minor: { ...DEFAULT_SPECS.minor },
    pitch: { ...DEFAULT_SPECS.pitch },
  },
  observed: { ...DEFAULT_OBSERVED },
});

export const createThreadDiameterInitialState = () => ({
  ...createDefaultFormState(),
  savedProfiles: [],
});

const cloneSpecs = (specs, fallbackUnit) => {
  const unit = fallbackUnit ?? specs?.minor?.unit ?? SPEC_UNIT.INCH;

  return {
    major: {
      min: specs?.major?.min ?? "",
      max: specs?.major?.max ?? "",
      unit,
    },
    minor: {
      min: specs?.minor?.min ?? "",
      max: specs?.minor?.max ?? "",
      unit,
    },
    pitch: {
      min: specs?.pitch?.min ?? "",
      max: specs?.pitch?.max ?? "",
      unit,
    },
  };
};

const threadDiameterSlice = createSlice({
  name: "threadDiameter",
  initialState: createThreadDiameterInitialState(),
  reducers: {
    setThreadName: (state, action) => {
      state.threadName = action.payload;
    },
    setThreadType: (state, action) => {
      state.threadType = action.payload;
    },
    setSpecUnit: (state, action) => {
      const nextUnit = action.payload;
      state.specUnit = nextUnit;
      state.specs.major.unit = nextUnit;
      state.specs.minor.unit = nextUnit;
      state.specs.pitch.unit = nextUnit;
    },
    setResultUnit: (state, action) => {
      state.resultUnit = action.payload;
    },
    setSpecField: (state, action) => {
      const { specKey, field, value } = action.payload;
      if (state.specs[specKey]) {
        state.specs[specKey][field] = value;
      }
    },
    setObservedField: (state, action) => {
      const { field, value } = action.payload;
      if (field in state.observed) {
        state.observed[field] = value;
      }
    },
    saveProfile: (state, action) => {
      const trimmedName = (state.threadName ?? "").trim();

      if (!trimmedName) {
        return;
      }

      if (!Array.isArray(state.savedProfiles)) {
        state.savedProfiles = [];
      }

      const normalizedName = trimmedName.toLowerCase();
      const existingIndex = state.savedProfiles.findIndex(
        (profile) => profile.name.trim().toLowerCase() === normalizedName
      );
      const now = action.payload?.savedAt ?? new Date().toISOString();
      const profileId =
        existingIndex >= 0
          ? state.savedProfiles[existingIndex].id
          : (action.payload?.id ?? `td-${Date.now()}`);

      const entry = {
        id: profileId,
        name: trimmedName,
        threadType: state.threadType,
        specUnit: state.specUnit,
        specs: cloneSpecs(state.specs, state.specUnit),
        observed: {
          diameterMm: state.observed?.diameterMm ?? "",
          threadHeightInch: state.observed?.threadHeightInch ?? "",
        },
        updatedAt: now,
      };

      if (existingIndex >= 0) {
        state.savedProfiles.splice(existingIndex, 1);
      }

      state.savedProfiles.unshift(entry);
      state.threadName = trimmedName;
      state.activeProfileId = profileId;
    },
    loadProfile: (state, action) => {
      const profile = state.savedProfiles?.find(
        (item) => item.id === action.payload
      );

      if (!profile) {
        return;
      }

      const unit = profile.specUnit ?? SPEC_UNIT.INCH;

      state.threadName = profile.name;
      state.activeProfileId = profile.id;
      state.threadType = profile.threadType ?? THREAD_TYPES.EXTERNAL;
      state.specUnit = unit;
      state.specs = cloneSpecs(profile.specs, unit);
      state.observed = {
        diameterMm: profile.observed?.diameterMm ?? "",
        threadHeightInch: profile.observed?.threadHeightInch ?? "",
      };
    },
    deleteProfile: (state, action) => {
      if (!Array.isArray(state.savedProfiles)) {
        return;
      }

      state.savedProfiles = state.savedProfiles.filter(
        (item) => item.id !== action.payload
      );

      if (state.activeProfileId === action.payload) {
        state.activeProfileId = null;
      }
    },
    resetThreadDiameter: (state) => {
      const defaults = createDefaultFormState();
      return {
        ...defaults,
        resultUnit: state.resultUnit ?? defaults.resultUnit,
        savedProfiles: Array.isArray(state.savedProfiles)
          ? state.savedProfiles
          : [],
      };
    },
  },
});

export const {
  setThreadName,
  setThreadType,
  setSpecUnit,
  setResultUnit,
  setSpecField,
  setObservedField,
  saveProfile,
  loadProfile,
  deleteProfile,
  resetThreadDiameter,
} = threadDiameterSlice.actions;

export const selectThreadDiameterState = (state) => state.threadDiameter;

export default threadDiameterSlice.reducer;
