"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CALCULATOR_TABS, getCalculatorTabId } from "@/constants/navigation";
import PositionCalculator from "@/features/calculator/components/PositionCalculator";
import AngleCalculator from "@/features/calculator/components/AngleCalculator";
import Converter from "@/features/calculator/components/Converter";
import PcdCalculator from "@/features/calculator/components/PcdCalculator";
import WeightCalculator from "@/features/calculator/components/WeightCalculator";
import ThreadDiameterCalculator from "@/features/calculator/components/ThreadDiameterCalculator";

const PANEL_MAP = {
  weight: WeightCalculator,
  converter: Converter,
  position: PositionCalculator,
  pcd: PcdCalculator,
  angle: AngleCalculator,
  "thread-diameter": ThreadDiameterCalculator,
};

const CalculatorView = () => {
  const searchParams = useSearchParams();
  const activeTab = getCalculatorTabId(searchParams.get("tab"));
  const ActivePanel = PANEL_MAP[activeTab] ?? Converter;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 sm:gap-6">
      <div
        className="border-border bg-surface grid w-full max-w-4xl grid-cols-3 gap-1 rounded-2xl border p-1 shadow-(--card-shadow) sm:flex sm:gap-0"
        role="tablist"
        aria-label="Calculator sections"
      >
        {CALCULATOR_TABS.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <Link
              key={tab.id}
              href={tab.href}
              role="tab"
              aria-selected={isActive}
              className={`flex items-center justify-center rounded-xl px-2 py-2 text-center text-xs font-semibold whitespace-nowrap transition sm:flex-1 sm:px-4 sm:py-2.5 sm:text-sm ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted hover:bg-primary-soft hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="w-full min-w-0" role="tabpanel">
        <ActivePanel />
      </div>
    </div>
  );
};

export default CalculatorView;
