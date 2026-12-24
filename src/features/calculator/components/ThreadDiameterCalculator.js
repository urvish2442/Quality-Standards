"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useDispatch, useSelector } from "react-redux";
import ThreadDiameterObserved from "@/features/calculator/components/ThreadDiameterObserved";
import ThreadDiameterResults from "@/features/calculator/components/ThreadDiameterResults";
import ThreadDiameterSavedProfiles from "@/features/calculator/components/ThreadDiameterSavedProfiles";
import ThreadDiameterSpecs from "@/features/calculator/components/ThreadDiameterSpecs";
import ThreadDiameterTypeCard from "@/features/calculator/components/ThreadDiameterTypeCard";
import { calculateThreadDiameter } from "@/features/calculator/utils/threadDiameter";
import {
  createThreadDiameterInitialState,
  deleteProfile,
  loadProfile,
  resetThreadDiameter,
  saveProfile,
  selectThreadDiameterState,
  setObservedField,
  setResultUnit,
  setSpecField,
  setSpecUnit,
  setThreadName,
  setThreadType,
} from "@/store/slices/threadDiameterSlice";

const SSR_FALLBACK_STATE = createThreadDiameterInitialState();
const EMPTY_SUBSCRIBE = () => () => {};

const useIsHydrated = () =>
  useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

const createProfileId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `td-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const ThreadDiameterCalculator = () => {
  const dispatch = useDispatch();
  const isHydrated = useIsHydrated();
  const storeState = useSelector(selectThreadDiameterState);
  const {
    threadName = "",
    activeProfileId = null,
    savedProfiles = [],
    threadType,
    specUnit,
    resultUnit,
    specs,
    observed,
  } = isHydrated ? storeState : SSR_FALLBACK_STATE;

  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [saveNotice, setSaveNotice] = useState(null);

  useEffect(() => {
    if (!saveNotice || saveNotice.type === "error") {
      return undefined;
    }

    const timer = setTimeout(() => setSaveNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [saveNotice]);

  const markModified = () => {
    if (result) {
      setIsDirty(true);
    }
    if (errors.length > 0) {
      setErrors([]);
      setFieldErrors({});
    }
  };

  const handleThreadNameChange = (value) => {
    dispatch(setThreadName(value));
    if (saveNotice) {
      setSaveNotice(null);
    }
  };

  const handleThreadTypeChange = (nextType) => {
    dispatch(setThreadType(nextType));
    setResult(null);
    setErrors([]);
    setFieldErrors({});
    setIsDirty(false);
  };

  const handleSpecUnitChange = (nextUnit) => {
    dispatch(setSpecUnit(nextUnit));
    markModified();
  };

  const handleSpecChange = (specKey, field, value) => {
    dispatch(setSpecField({ specKey, field, value }));
    markModified();
  };

  const handleObservedChange = (field, value) => {
    dispatch(setObservedField({ field, value }));
    markModified();
  };

  const handleResultUnitChange = (nextUnit) => {
    dispatch(setResultUnit(nextUnit));
  };

  const handleSave = () => {
    const trimmed = threadName.trim();

    if (!trimmed) {
      setSaveNotice({
        type: "error",
        message: "Enter a thread name before saving.",
      });
      return;
    }

    const exists = savedProfiles.some(
      (profile) => profile.name.trim().toLowerCase() === trimmed.toLowerCase()
    );

    dispatch(
      saveProfile({
        id: createProfileId(),
        savedAt: new Date().toISOString(),
      })
    );

    setSaveNotice({
      type: "success",
      message: exists ? `Updated "${trimmed}".` : `Saved "${trimmed}".`,
    });
  };

  const handleLoadProfile = (profileId) => {
    const target = savedProfiles.find((item) => item.id === profileId);
    dispatch(loadProfile(profileId));
    setResult(null);
    setErrors([]);
    setFieldErrors({});
    setIsDirty(false);
    setSaveNotice(
      target ? { type: "info", message: `Loaded "${target.name}".` } : null
    );
  };

  const handleDeleteProfile = (profileId) => {
    const target = savedProfiles.find((item) => item.id === profileId);
    dispatch(deleteProfile(profileId));
    if (target) {
      setSaveNotice({ type: "info", message: `Deleted "${target.name}".` });
    }
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    const outcome = calculateThreadDiameter({ threadType, specs, observed });

    if (!outcome.isValid) {
      setResult(null);
      setErrors(outcome.errors);
      setFieldErrors(outcome.fieldErrors);
      setIsDirty(false);
      return;
    }

    setResult(outcome);
    setErrors([]);
    setFieldErrors({});
    setIsDirty(false);
  };

  const handleReset = () => {
    dispatch(resetThreadDiameter());
    setResult(null);
    setErrors([]);
    setFieldErrors({});
    setIsDirty(false);
    setSaveNotice(null);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-6">
      <section className="border-border bg-surface rounded-2xl border p-4 shadow-(--card-shadow) sm:p-6">
        <p className="bg-primary-soft text-primary mb-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold tracking-[0.14em] uppercase">
          Thread Diameter Calculator
        </p>
        <h2 className="font-(family-name:--font-sora) text-xl font-semibold tracking-tight sm:text-2xl">
          External &amp; internal thread diameter inspection
        </h2>
        <p className="text-muted mt-2 max-w-3xl text-sm">
          Calculate unknown minor or major thread diameters and save profiles
          locally to quickly switch between parts running on different machines.
        </p>
      </section>

      <ThreadDiameterSavedProfiles
        profiles={savedProfiles}
        activeProfileId={activeProfileId}
        onLoad={handleLoadProfile}
        onDelete={handleDeleteProfile}
      />

      <form onSubmit={handleCalculate} noValidate className="w-full min-w-0">
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 sm:gap-6 lg:col-span-7">
            <ThreadDiameterTypeCard
              threadName={threadName}
              threadType={threadType}
              saveNotice={saveNotice}
              onThreadNameChange={handleThreadNameChange}
              onThreadTypeChange={handleThreadTypeChange}
              onSave={handleSave}
            />

            <ThreadDiameterSpecs
              threadType={threadType}
              specUnit={specUnit}
              specs={specs}
              fieldErrors={fieldErrors}
              onSpecUnitChange={handleSpecUnitChange}
              onSpecChange={handleSpecChange}
            />

            <ThreadDiameterObserved
              threadType={threadType}
              observed={observed}
              fieldErrors={fieldErrors}
              onObservedChange={handleObservedChange}
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-primary text-primary-foreground h-11 flex-1 cursor-pointer rounded-xl px-6 text-sm font-semibold shadow-sm transition hover:opacity-90 active:scale-[0.99] sm:flex-none"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="border-border bg-surface text-foreground hover:bg-primary-soft h-11 flex-1 cursor-pointer rounded-xl border px-6 text-sm font-semibold transition active:scale-[0.99] sm:flex-none"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <ThreadDiameterResults
              result={result}
              errors={errors}
              isDirty={isDirty}
              displayUnit={resultUnit}
              onDisplayUnitChange={handleResultUnitChange}
            />
          </div>
        </div>
      </form>
    </div>
  );
};

export default ThreadDiameterCalculator;
