"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { contact } from "@/content/contact";
import { isBooked } from "@/features/booking/lib/response";
import {
  bookingRequestSchema,
  fieldErrors,
  type BookingField,
} from "@/features/booking/lib/schema";
import {
  bookableMonths,
  datesOfMonth,
  isBookableDay,
  localParts,
  shiftMonth,
  weekdayOf,
} from "@/features/booking/lib/slots";
import { turnstileSiteKey } from "@/features/booking/lib/turnstile-widget";
import { Button } from "@/shared/ui/Button";
import styles from "./BookingCard.module.css";
import { Turnstile, type TurnstileHandle } from "./Turnstile";

const copy = contact.booking;

type Availability = { status: "error" } | { status: "ready"; slots: string[] };
type Step = "calendar" | "time" | "form" | "done";
type InputField = Exclude<BookingField, "start">;
type Fields = Record<InputField | "website", string>;
type FormError = "failed" | "tooMany" | "robot";

type State = {
  /** When the card started, so every render agrees on "today". */
  now: number;
  step: Step;
  /** The month on screen, as "YYYY-MM". */
  month: string;
  /** Free slots of each month already asked for (missing: still loading). */
  availability: Partial<Record<string, Availability>>;
  day: string | null;
  slot: string | null;
  timeError: string | null;
  fields: Fields;
  errors: Partial<Record<BookingField, string>>;
  formError: FormError | null;
  sending: boolean;
  booked: string | null;
};

type Action =
  | { type: "month"; delta: number }
  | { type: "loaded"; month: string; slots: string[] }
  | { type: "failed"; month: string }
  | { type: "retry" }
  | { type: "day"; day: string }
  | { type: "slot"; slot: string }
  | { type: "continue" }
  | { type: "step"; step: Step }
  | { type: "field"; field: keyof Fields; value: string }
  | { type: "invalid"; errors: Partial<Record<BookingField, string>> }
  | { type: "sending" }
  | { type: "booked" }
  | { type: "taken"; message: string }
  | { type: "sendFailed"; error: FormError };

const emptyFields: Fields = { name: "", whatsapp: "", email: "", idea: "", website: "" };

function init(): State {
  const now = Date.now();
  return {
    now,
    step: "calendar",
    month: bookableMonths(new Date(now)).first,
    availability: {},
    day: null,
    slot: null,
    timeError: null,
    fields: emptyFields,
    errors: {},
    formError: null,
    sending: false,
    booked: null,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "month": {
      const { first, last } = bookableMonths(new Date(state.now));
      const month = shiftMonth(state.month, action.delta);
      return month < first || month > last ? state : { ...state, month };
    }
    case "loaded":
      return {
        ...state,
        availability: {
          ...state.availability,
          [action.month]: { status: "ready", slots: action.slots },
        },
      };
    case "failed":
      return {
        ...state,
        availability: { ...state.availability, [action.month]: { status: "error" } },
      };
    case "retry": {
      // Forget the failed month, so it's asked for again.
      const availability = { ...state.availability };
      delete availability[state.month];
      return { ...state, availability };
    }
    case "day":
      return { ...state, step: "time", day: action.day, slot: null, timeError: null };
    case "slot":
      return { ...state, slot: action.slot, timeError: null };
    case "continue":
      return state.slot
        ? { ...state, step: "form", formError: null }
        : { ...state, timeError: copy.errors.time };
    case "step":
      return { ...state, step: action.step, timeError: null, formError: null };
    case "field": {
      const errors = { ...state.errors };
      if (action.field !== "website") delete errors[action.field];
      return { ...state, fields: { ...state.fields, [action.field]: action.value }, errors };
    }
    case "invalid":
      return { ...state, errors: action.errors };
    case "sending":
      return { ...state, sending: true, formError: null };
    case "booked": {
      // Ask for the month again next time: this slot is now taken.
      const availability = { ...state.availability };
      if (state.day) delete availability[state.day.slice(0, 7)];
      return {
        ...state,
        sending: false,
        step: "done",
        booked: state.slot,
        slot: null,
        availability,
      };
    }
    case "taken": {
      // Ask for the month again: the calendar changed.
      const availability = { ...state.availability };
      if (state.day) delete availability[state.day.slice(0, 7)];
      return {
        ...state,
        sending: false,
        step: "time",
        slot: null,
        timeError: action.message,
        availability,
      };
    }
    case "sendFailed":
      return { ...state, sending: false, formError: action.error };
  }
}

/** How a slot reads in the copy: weekday, day, month and time, in Argentina. */
function slotWords(iso: string) {
  const parts = localParts(new Date(iso));
  return {
    weekday: copy.weekdayNames[parts.weekday] ?? "",
    day: parts.day,
    month: copy.months[parts.month - 1] ?? "",
    time: parts.time,
  };
}

function dayWords(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return {
    weekday: copy.weekdayNames[weekdayOf(date)] ?? "",
    day: day ?? 0,
    month: copy.months[(month ?? 1) - 1] ?? "",
  };
}

async function loadMonth(month: string, signal: AbortSignal): Promise<string[]> {
  const response = await fetch(`/api/booking/availability?month=${month}`, { signal });
  if (!response.ok) throw new Error("unavailable");
  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("slots" in data) ||
    !Array.isArray(data.slots)
  ) {
    throw new Error("invalid");
  }
  return data.slots.filter((slot): slot is string => typeof slot === "string");
}

const noSubscription = () => () => {};

/** Missing only in production without the key: then the form shows the generic error. */
const siteKey = turnstileSiteKey();

/** Which message a failed answer of the booking API shows. */
function failureOf(status: number): FormError {
  if (status === 429) return "tooMany";
  if (status === 403) return "robot";
  return "failed";
}

/**
 * Our own booking calendar (design file "mascota 3"): day → time → details → done.
 * Free times come from the agency's Google Calendar through our API. If they can't load, it
 * says so and offers to try again; without JavaScript it points to "¿Preferís escribirnos?".
 */
export function BookingCard() {
  const id = useId();
  const [state, dispatch] = useReducer(reducer, undefined, init);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  const turnstile = useRef<TurnstileHandle>(null);
  const turnstileUnavailable = useCallback(
    () => dispatch({ type: "sendFailed", error: "failed" }),
    [],
  );
  // False on the server and while hydrating; true once the page is interactive.
  const interactive = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  const monthKnown = state.availability[state.month] !== undefined;
  useEffect(() => {
    if (!interactive || monthKnown) return;
    const controller = new AbortController();
    const month = state.month;
    loadMonth(month, controller.signal).then(
      (slots) => dispatch({ type: "loaded", month, slots }),
      () => {
        if (!controller.signal.aborted) dispatch({ type: "failed", month });
      },
    );
    return () => controller.abort();
  }, [interactive, monthKnown, state.month]);

  // On each step change, focus moves to the new step's heading (read by screen readers).
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    heading.current?.focus();
  }, [state.step]);

  const loadError = (
    <div className={styles.loadError}>
      <p className={styles.fallback}>{copy.loadError}</p>
      <button
        type="button"
        className={styles.back}
        onClick={() => {
          dispatch({ type: "retry" });
          // The button goes away while loading: keep the focus in the card.
          heading.current?.focus();
        }}
      >
        {copy.retry}
      </button>
    </div>
  );

  if (!interactive) {
    return (
      <div className={styles.card}>
        <noscript>
          <p className={styles.fallback}>{copy.noScript}</p>
        </noscript>
      </div>
    );
  }

  const availability = state.availability[state.month];
  const slotsByDay = new Map<string, string[]>();
  if (availability?.status === "ready") {
    for (const slot of availability.slots) {
      const { date } = localParts(new Date(slot));
      slotsByDay.set(date, [...(slotsByDay.get(date) ?? []), slot]);
    }
  }
  const now = new Date(state.now);
  const { first, last } = bookableMonths(now);

  let body: ReactNode;
  if (state.step === "calendar") {
    const [year, monthNumber] = state.month.split("-").map(Number);
    const dates = datesOfMonth(state.month);
    const offset = (weekdayOf(dates[0] ?? `${state.month}-01`) + 6) % 7;
    body = (
      <div>
        <div className={styles.head}>
          <button
            type="button"
            className={styles.arrowButton}
            aria-label={copy.previousMonth}
            disabled={state.month <= first}
            onClick={() => dispatch({ type: "month", delta: -1 })}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <h3 ref={heading} tabIndex={-1} className={styles.month} aria-live="polite">
            {copy.monthTitle(copy.months[(monthNumber ?? 1) - 1] ?? "", year ?? 0)}
          </h3>
          <button
            type="button"
            className={styles.arrowButton}
            aria-label={copy.nextMonth}
            disabled={state.month >= last}
            onClick={() => dispatch({ type: "month", delta: 1 })}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
        {availability?.status === "error" ? (
          loadError
        ) : (
          <div className={styles.calendar} aria-busy={availability ? undefined : true}>
            {copy.weekdays.map((initial, i) => (
              <span key={i} className={styles.weekday} aria-hidden="true">
                {initial}
              </span>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`gap-${i}`} />
            ))}
            {dates.map((date) => {
              const open = isBookableDay(date, now) && (slotsByDay.get(date)?.length ?? 0) > 0;
              return (
                <button
                  key={date}
                  type="button"
                  className={styles.day}
                  disabled={!open}
                  aria-label={copy.dayLabel(dayWords(date))}
                  onClick={() => dispatch({ type: "day", day: date })}
                >
                  {Number(date.slice(8))}
                </button>
              );
            })}
          </div>
        )}
        {availability ? null : (
          <p className="sr-only" role="status">
            {copy.loading}
          </p>
        )}
      </div>
    );
  } else if (state.step === "time" && state.day) {
    const daySlots = slotsByDay.get(state.day) ?? [];
    body = (
      <div>
        <button
          type="button"
          className={styles.back}
          onClick={() => dispatch({ type: "step", step: "calendar" })}
        >
          {copy.changeDay}
        </button>
        <h3 ref={heading} tabIndex={-1} className={styles.stepTitle}>
          {copy.timesTitle(dayWords(state.day))}
        </h3>
        {availability?.status === "error" ? (
          loadError
        ) : (
          <div className={styles.times} aria-busy={availability ? undefined : true}>
            {daySlots.map((slot) => (
              <button
                key={slot}
                type="button"
                className={styles.time}
                aria-pressed={state.slot === slot}
                onClick={() => dispatch({ type: "slot", slot })}
              >
                {localParts(new Date(slot)).time}
              </button>
            ))}
          </div>
        )}
        <p className={styles.error} aria-live="polite">
          {state.timeError}
        </p>
        <Button type="button" width="full" onClick={() => dispatch({ type: "continue" })}>
          {copy.continue}
        </Button>
      </div>
    );
  } else if (state.step === "form" && state.slot) {
    const slot = state.slot;
    const submit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (state.sending) return;
      const payload = { ...state.fields, start: slot };
      // The trap field is checked on the server only: here it never blocks a person.
      const result = bookingRequestSchema.safeParse({ ...payload, website: "" });
      if (!result.success) {
        const errors = fieldErrors(result.error);
        if (errors.start) {
          dispatch({ type: "taken", message: errors.start });
          return;
        }
        dispatch({ type: "invalid", errors });
        const firstInvalid = (["name", "whatsapp", "email", "idea"] as const).find(
          (field) => errors[field],
        );
        if (firstInvalid) document.getElementById(`${id}-${firstInvalid}`)?.focus();
        return;
      }
      const check = turnstile.current;
      if (!siteKey || !check) {
        dispatch({ type: "sendFailed", error: "failed" });
        return;
      }
      dispatch({ type: "sending" });
      try {
        const turnstileToken = await check.token();
        const response = await fetch("/api/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, turnstileToken }),
        });
        // "¡Listo!" only when the API says Google confirmed the meeting.
        if (await isBooked(response)) dispatch({ type: "booked" });
        else if (response.status === 409) dispatch({ type: "taken", message: copy.errors.taken });
        else dispatch({ type: "sendFailed", error: failureOf(response.status) });
      } catch {
        dispatch({ type: "sendFailed", error: "failed" });
      } finally {
        // Each token works once: get a fresh one for the next try.
        check.reset();
      }
    };

    const field = (
      name: InputField,
      options: { type?: string; inputMode?: "tel"; autoComplete: string; multiline?: boolean },
    ) => {
      const fieldId = `${id}-${name}`;
      const errorId = `${fieldId}-error`;
      const error = state.errors[name];
      const labels = copy.fields[name];
      const shared = {
        id: fieldId,
        name,
        value: state.fields[name],
        placeholder: labels.placeholder || undefined,
        autoComplete: options.autoComplete,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
        className: styles.input,
      };
      return (
        <div className={styles.field}>
          <label htmlFor={fieldId} className={styles.label}>
            {labels.label}
          </label>
          {options.multiline ? (
            <textarea
              {...shared}
              onChange={(event) =>
                dispatch({ type: "field", field: name, value: event.target.value })
              }
            />
          ) : (
            <input
              {...shared}
              type={options.type ?? "text"}
              inputMode={options.inputMode}
              onChange={(event) =>
                dispatch({ type: "field", field: name, value: event.target.value })
              }
            />
          )}
          {error ? (
            <p id={errorId} className={styles.fieldError}>
              {error}
            </p>
          ) : null}
        </div>
      );
    };

    body = (
      <form onSubmit={submit} noValidate>
        <button
          type="button"
          className={styles.back}
          onClick={() => dispatch({ type: "step", step: "time" })}
        >
          {copy.changeTime}
        </button>
        <h3 ref={heading} tabIndex={-1} className={styles.summary}>
          {copy.summary(slotWords(slot))}
        </h3>
        {field("name", { autoComplete: "name" })}
        {field("whatsapp", { type: "tel", inputMode: "tel", autoComplete: "tel" })}
        {field("email", { type: "email", autoComplete: "email" })}
        {field("idea", { autoComplete: "off", multiline: true })}
        <div className={styles.trap} aria-hidden="true">
          <label htmlFor={`${id}-website`}>{copy.honeypot}</label>
          <input
            id={`${id}-website`}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={state.fields.website}
            onChange={(event) =>
              dispatch({ type: "field", field: "website", value: event.target.value })
            }
          />
        </div>
        <p className={styles.privacy}>{copy.privacy}</p>
        {siteKey ? (
          <Turnstile
            siteKey={siteKey}
            ref={turnstile}
            onUnavailable={turnstileUnavailable}
            className={styles.turnstile}
          />
        ) : null}
        <p className={styles.error} aria-live="polite">
          {state.formError === "tooMany" ? copy.errors.tooMany : null}
          {state.formError === "robot" ? copy.errors.robot : null}
          {state.formError === "failed" ? copy.errors.failed : null}
        </p>
        <Button type="submit" width="full" icon="check" disabled={state.sending}>
          {state.sending ? copy.sending : copy.submit}
        </Button>
      </form>
    );
  } else if (state.step === "done" && state.booked) {
    body = (
      <div className={styles.done}>
        <Image
          src={copy.done.mascot.src}
          width={copy.done.mascot.width}
          height={copy.done.mascot.height}
          alt={copy.done.mascot.alt}
          sizes="200px"
          className={styles.mascot}
        />
        <h3 ref={heading} tabIndex={-1} className={styles.doneTitle}>
          {copy.done.title}
        </h3>
        <p className={styles.doneText}>{copy.done.text(slotWords(state.booked))}</p>
        <button
          type="button"
          className={styles.back}
          onClick={() => dispatch({ type: "step", step: "calendar" })}
        >
          {copy.done.again}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.card} data-step={state.step}>
      {body}
    </div>
  );
}
