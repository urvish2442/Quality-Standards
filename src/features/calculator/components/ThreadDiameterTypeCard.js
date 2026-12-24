"use client";

import { Save } from "lucide-react";
import { THREAD_TYPE_OPTIONS } from "@/features/calculator/constants/threadDiameter";

const ThreadDiameterTypeCard = ({
  threadName,
  threadType,
  saveNotice,
  onThreadNameChange,
  onThreadTypeChange,
  onSave,
}) => {
  return (
    <section className="border-border bg-surface w-full min-w-0 rounded-2xl border p-4 shadow-(--card-shadow) sm:p-6">
      <fieldset className="min-w-0">
        <legend className="font-(family-name:--font-sora) text-base font-semibold">
          1. Thread Type &amp; Name
        </legend>

        <div className="mt-4">
          <label
            htmlFor="thread-name-input"
            className="mb-1 block text-xs font-medium"
          >
            Thread / Part Name
          </label>
          <div className="flex items-center gap-2">
            <input
              id="thread-name-input"
              type="text"
              value={threadName}
              onChange={(event) => onThreadNameChange(event.target.value)}
              placeholder="e.g. 1.5 - 12 Stub Acme 2G"
              className={`bg-background h-11 min-w-0 flex-1 rounded-xl border px-3 text-sm transition outline-none ${
                saveNotice?.type === "error"
                  ? "border-error focus:border-error"
                  : "border-border focus:border-primary"
              }`}
            />
            <button
              type="button"
              onClick={onSave}
              className="border-primary/40 bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition active:scale-[0.99]"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
          {saveNotice ? (
            <p
              role="status"
              className={`mt-1.5 text-xs font-medium ${
                saveNotice.type === "error"
                  ? "text-error"
                  : saveNotice.type === "success"
                    ? "text-success"
                    : "text-muted"
              }`}
            >
              {saveNotice.message}
            </p>
          ) : null}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup">
          {THREAD_TYPE_OPTIONS.map((option) => {
            const isSelected = threadType === option.id;

            return (
              <label
                key={option.id}
                className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-3 transition sm:p-4 ${
                  isSelected
                    ? "border-primary bg-primary-soft/50 text-foreground"
                    : "border-border bg-background text-muted hover:bg-primary-soft/30 hover:text-foreground"
                }`}
              >
                <input
                  type="radio"
                  name="thread-type"
                  value={option.id}
                  checked={isSelected}
                  onChange={() => onThreadTypeChange(option.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--primary)]"
                />
                <span>
                  <span className="text-foreground block text-sm font-semibold">
                    {option.label}
                  </span>
                  <span className="text-muted mt-0.5 block text-xs">
                    {option.description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
};

export default ThreadDiameterTypeCard;
