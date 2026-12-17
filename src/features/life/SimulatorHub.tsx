"use client";
import { useCallback, useEffect, useState } from "react";
import { useI18n } from "../../i18n";
import OperatingPlan from "../simulator/OperatingPlan";
import { operatingCopy } from "../simulator/operatingCopy";
import Simulator from "../simulator/Simulator";
import SaasDecision from "../simulator/SaasDecision";
import SiteCashPressure from "../simulator/SiteCashPressure";
import { siteCashCopy } from "../simulator/siteCashCopy";
import { decisionCopy } from "../simulator/decisionCopy";
import LifeModule from "./LifeModule";
import { lifeCopy } from "./copy";

const modules = [
  "runway",
  "saas-decision",
  "cash-pressure",
  "startup",
  "silicon-valley",
] as const;
type Module = (typeof modules)[number];

const symbols: Record<Module, string> = {
  runway: "M3 3v18h18M6 15l4-5 4 2 7-8",
  "saas-decision": "M5 21v-3c0-6 14-5 14-13V3m-4 4 4-4 3 4M5 21V3M2 7l3-4 3 4",
  "cash-pressure": "M3 4v16h18M7 15l5-6 4 3 5-7m-4 0h4v4",
  startup: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM10 8l6 4-6 4z",
  "silicon-valley": "M3 20 9 8l3 5 4-8 6 15H3Zm11-10 2 2 2-2M4 4h3M5.5 2.5v3",
};

/** Keep local inputs mounted while switching simulator modules. */
export default function SimulatorHub(): React.JSX.Element {
  const { language } = useI18n();
  const c = lifeCopy[language];
  const labels = {
    runway: operatingCopy[language].label,
    startup: c.startup,
    "saas-decision": decisionCopy[language].label,
    "cash-pressure": siteCashCopy[language].title,
    "silicon-valley": c.life,
  };
  const [
    { active, openedRunway, openedDecision, openedCashPressure, openedStartup },
    setSelection,
  ] = useState<{
    active: Module;
    openedRunway: boolean;
    openedDecision: boolean;
    openedCashPressure: boolean;
    openedStartup: boolean;
  }>({
    active: "startup",
    openedRunway: false,
    openedDecision: false,
    openedCashPressure: false,
    openedStartup: false,
  });
  const activate = useCallback((module: Module): void => {
    setSelection((previous) => ({
      active: module,
      openedRunway: previous.openedRunway || module === "runway",
      openedDecision: previous.openedDecision || module === "saas-decision",
      openedCashPressure:
        previous.openedCashPressure || module === "cash-pressure",
      openedStartup: previous.openedStartup || module === "startup",
    }));
  }, []);
  useEffect(() => {
    const sync = (initial: boolean): void => {
      const module = modules.find((value) => location.hash === `#${value}`);
      if (location.hash === "#content-offer") activate("saas-decision");
      else if (module) activate(module);
      else if (initial || location.hash === "") activate("startup");
      // In-page accessibility anchors must not unload the active module.
    };
    sync(true);
    const onHashChange = (): void => sync(false);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [activate]);
  function choose(value: Module): void {
    activate(value);
    const url = new URL(location.href);
    url.hash = value === "startup" ? "" : value;
    history.replaceState(
      history.state,
      "",
      url.pathname + url.search + url.hash,
    );
  }
  return (
    <>
      <section
        id="silicon-valley"
        aria-label={c.choose}
        className="tool-picker"
      >
        <h2 className="sr-only">{c.choose}</h2>
        <div className="tool-switch">
          {modules.map((value) => (
            <button
              key={value}
              id={
                value === "saas-decision" || value === "cash-pressure"
                  ? value
                  : undefined
              }
              type="button"
              aria-pressed={active === value}
              onClick={() => choose(value)}
              className="module-button"
              aria-label={labels[value]}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.85"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={symbols[value]} />
              </svg>
              <span className="hidden md:inline">{labels[value]}</span>
              <span className="md:hidden">
                {value === "runway"
                  ? operatingCopy[language].short
                  : c.shortLabels[value]}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div hidden={active !== "startup"}>
        <Simulator enabled={openedStartup} />
      </div>
      {openedRunway && (
        <div hidden={active !== "runway"}>
          <OperatingPlan />
        </div>
      )}
      {openedDecision && (
        <div hidden={active !== "saas-decision"}>
          <SaasDecision />
        </div>
      )}
      {openedCashPressure && (
        <div hidden={active !== "cash-pressure"}>
          <SiteCashPressure />
        </div>
      )}
      {active === "silicon-valley" && <LifeModule />}
    </>
  );
}
