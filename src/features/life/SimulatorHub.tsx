"use client";
import { useCallback, useEffect, useState } from "react";
import { useI18n } from "../../i18n";
import Simulator from "../simulator/Simulator";
import SaasDecision from "../simulator/SaasDecision";
import SiteCashPressure from "../simulator/SiteCashPressure";
import { siteCashCopy } from "../simulator/siteCashCopy";
import { decisionCopy } from "../simulator/decisionCopy";
import LifeModule from "./LifeModule";
import { lifeCopy } from "./copy";

const modules = [
  "startup",
  "saas-decision",
  "cash-pressure",
  "silicon-valley",
] as const;
type Module = (typeof modules)[number];

/** Keep local inputs mounted while switching simulator modules. */
export default function SimulatorHub(): React.JSX.Element {
  const { language } = useI18n();
  const c = lifeCopy[language];
  const labels = {
    startup: c.startup,
    "saas-decision": decisionCopy[language].label,
    "cash-pressure": siteCashCopy[language].title,
    "silicon-valley": c.life,
  };
  const [
    { active, openedDecision, openedCashPressure, openedStartup },
    setSelection,
  ] = useState<{
    active: Module;
    openedDecision: boolean;
    openedCashPressure: boolean;
    openedStartup: boolean;
  }>({
    active: "startup",
    openedDecision: false,
    openedCashPressure: false,
    openedStartup: false,
  });
  const activate = useCallback((module: Module): void => {
    setSelection((previous) => ({
      active: module,
      openedDecision: previous.openedDecision || module === "saas-decision",
      openedCashPressure:
        previous.openedCashPressure || module === "cash-pressure",
      openedStartup: previous.openedStartup || module === "startup",
    }));
  }, []);
  useEffect(() => {
    const sync = (initial: boolean): void => {
      const module = modules.find((value) => location.hash === `#${value}`);
      if (module) activate(module);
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
        className="mx-auto max-w-5xl scroll-mt-20 px-4 pt-6 sm:px-6"
      >
        <h2 className="mb-3 text-sm font-semibold text-dark-600">{c.choose}</h2>
        <div className="flex flex-wrap gap-3">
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
              className={
                (active === value ? "btn-primary" : "btn-secondary") +
                " min-h-11 scroll-mt-20 px-5 py-3"
              }
            >
              {labels[value]}
            </button>
          ))}
        </div>
      </section>
      <div hidden={active !== "startup"}>
        <Simulator enabled={openedStartup} />
      </div>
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
