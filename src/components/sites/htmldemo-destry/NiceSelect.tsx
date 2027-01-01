"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useDismiss } from "./use-dismiss";

export interface SelectOption {
  value: string;
  label: string;
}

interface NiceSelectProps {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
}

/** Drop-down that looks like the source's jQuery Nice Select and works with the keyboard. */
export function NiceSelect({ label, options, value, onChange }: NiceSelectProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const [focused, setFocused] = useState(selected);
  useDismiss(ref, open, () => setOpen(false));

  const show = () => {
    setFocused(selected);
    setOpen(true);
  };
  const pick = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const target = { ArrowDown: Math.min(last, focused + 1), ArrowUp: Math.max(0, focused - 1), Home: 0, End: last }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      if (open) setFocused(target);
      else show();
    } else if (open && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      pick(focused);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className={`nice-select ${open ? "open" : ""}`}>
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${focused}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        {options[selected].label}
      </button>
      <ul id={`${id}-list`} role="listbox" aria-label={label} className="list" inert={!open}>
        {options.map((option, i) => (
          <li
            key={option.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === selected}
            className={`option ${i === focused ? "focus" : ""}`}
            onClick={() => pick(i)}
          >
            {option.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
