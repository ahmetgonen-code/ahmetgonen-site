import { createContext, useContext, type ComponentProps } from "react";
export const DisplayCurrency = createContext<{
  code: string;
  rate: number | null;
}>({ code: "", rate: null });
export function AmountInput({
  monetary,
  value,
  min,
  max,
  onValue,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "min" | "max"> & {
  monetary: boolean;
  value?: number | null;
  min: number;
  max: number;
  onValue: (n: number, blank: boolean) => void;
}) {
  const currency = useContext(DisplayCurrency);
  const rate = monetary ? currency.rate : 1;
  // Never write rounded display values into the plan on a currency switch.
  const display = (n: number) =>
    rate === null
      ? undefined
      : rate === 1
        ? n
        : Number((n * rate).toPrecision(14));
  return (
    <input
      {...props}
      type="number"
      min={display(min)}
      max={display(max)}
      disabled={props.disabled || rate === null}
      title={
        props.title && rate !== null
          ? display(min) + " – " + display(max)
          : undefined
      }
      value={
        value != null && Number.isFinite(value) ? (display(value) ?? "") : ""
      }
      onChange={(e) => {
        if (rate === null) return;
        const n = e.currentTarget.valueAsNumber;
        const local =
          n === display(min)
            ? min
            : n === display(max)
              ? max
              : rate === 1
                ? n
                : Number((n / rate).toPrecision(15));
        onValue(local, e.currentTarget.value === "");
      }}
    />
  );
}
