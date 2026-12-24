import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
} from "redux-persist";
import autoMergeLevel2 from "redux-persist/lib/stateReconciler/autoMergeLevel2";
import rootReducer from "./rootReducer";
import storage from "./storage";

const PERSIST_KEY = "quality-standards";
const PERSIST_VERSION = 3;
const PERSIST_IGNORED_ACTIONS = [
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
];

const persistConfig = {
  key: PERSIST_KEY,
  version: PERSIST_VERSION,
  storage,
  stateReconciler: autoMergeLevel2,
  // Add slice keys here to persist them in localStorage.
  whitelist: ["threadDiameter"],
  migrate: async (state) => {
    if (!state?.threadDiameter) {
      return state;
    }

    const existing = state.threadDiameter;
    const sharedUnit =
      existing.specUnit ?? existing.specs?.minor?.unit ?? "inch";

    return {
      ...state,
      threadDiameter: {
        ...existing,
        threadName: existing.threadName ?? "",
        activeProfileId: existing.activeProfileId ?? null,
        savedProfiles: Array.isArray(existing.savedProfiles)
          ? existing.savedProfiles
          : [],
        specUnit: sharedUnit,
        resultUnit: existing.resultUnit ?? "mm",
        specs: {
          major: { ...existing.specs?.major, unit: sharedUnit },
          minor: { ...existing.specs?.minor, unit: sharedUnit },
          pitch: { ...existing.specs?.pitch, unit: sharedUnit },
        },
      },
    };
  },
};

export const persistedReducer = persistReducer(persistConfig, rootReducer);

export const makeStore = () => {
  return configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: PERSIST_IGNORED_ACTIONS,
        },
      }),
  });
};
