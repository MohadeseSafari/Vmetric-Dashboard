"use client";

import { Listbox } from "@headlessui/react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useDictionary } from "@/i18n/use-dictionary";

const options = [
  { id: 1, key: "nextJs" },
  { id: 2, key: "remix" },
  { id: 3, key: "astro" },
  { id: 4, key: "svelteKit" }
] as const;

export default function HeadlessSelect() {
  const t = useDictionary("demo");
  const [selected, setSelected] = useState(options[0]);

  return (
    <Listbox value={selected} onChange={setSelected}>
      <Listbox.Label className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {t("label")}
      </Listbox.Label>
      <div className="relative mt-2">
        <Listbox.Button className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-800 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <span>{t(`options.${selected.key}`)}</span>
          <span className="text-xs text-slate-500">{"\u25BE"}</span>
        </Listbox.Button>
        <Listbox.Options className="absolute z-10 mt-2 w-full rounded-lg border border-slate-200 bg-white p-1 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {options.map((option) => (
            <Listbox.Option
              key={option.id}
              value={option}
              className={({ active }) =>
                cn(
                  "cursor-pointer rounded-md px-3 py-2 text-slate-700 transition dark:text-slate-100",
                  active && "bg-slate-100 dark:bg-slate-800"
                )
              }
            >
              {t(`options.${option.key}`)}
            </Listbox.Option>
          ))}
        </Listbox.Options>
      </div>
    </Listbox>
  );
}
