import { useEffect, useRef, useState } from "react";
import {
  X,
  Inbox,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarDays,
} from "lucide-react";
import Badge from "./ui/Badge";

export function Modal({ open, title, onClose, children, width = "610px" }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusableElements = () =>
      Array.from(
        dialogRef.current?.querySelectorAll(
          'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ) || [],
      ).filter((element) => element.getClientRects().length > 0);

    getFocusableElements()[0]?.focus();
    const handler = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements();
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (!firstElement) {
        event.preventDefault();
        dialogRef.current?.focus();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handler);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal"
        style={{ "--modal-width": width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex="-1"
      >
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ text = "Todavía no hay registros", small = false }) {
  return (
    <div className={`empty ${small ? "empty-sm" : ""}`} role="status">
      <div className="empty-icon">
        <Inbox size={25} />
      </div>
      <strong>Sin información</strong>
      <span>{text}</span>
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <LoaderCircle size={22} className="spin" /> Cargando información...
    </div>
  );
}

export function Notice({ type = "error", children, onClose }) {
  if (!children) return null;
  return (
    <div
      className={`notice notice-${type}`}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      {type === "success" ? (
        <CheckCircle2 size={17} />
      ) : (
        <AlertCircle size={17} />
      )}
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Cerrar aviso">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function Field({ label, required = false, children, hint }) {
  return (
    <label className="field">
      <span className="field-label">
        {label} {required && <em>*</em>}
      </span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Status({
  active,
  activeLabel = "Activo",
  inactiveLabel = "Inactivo",
}) {
  return (
    <Badge tone={active ? "positive" : "muted"} className="status">
      <span className="status-dot" aria-hidden="true" />
      {active ? activeLabel : inactiveLabel}
    </Badge>
  );
}

export function Select({
  value,
  onChange,
  options = [],
  placeholder = "Seleccionar...",
  required = false,
  disabled = false,
  className = "",
  name,
  "aria-label": ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    const index = options.findIndex((option) =>
      String(typeof option === "string" ? option : option.value) ===
      String(value),
    );
    setActiveIndex(index);
  }, [options, value]);

  const normalizedOptions = options.map((option) =>
    typeof option === "string"
      ? { value: option, label: option }
      : option,
  );
  const selected = normalizedOptions.find(
    (option) => String(option.value) === String(value),
  );

  const choose = (option) => {
    setOpen(false);
    onChange(option.value);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex((index) => (index < 0 ? 0 : index));
        return;
      }
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) =>
        Math.max(
          0,
          Math.min(normalizedOptions.length - 1, index + direction),
        ),
      );
    }
    if (event.key === "Enter" && open && activeIndex >= 0) {
      event.preventEvent?.();
      choose(normalizedOptions[activeIndex]);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`custom-select ${open ? "custom-select-open" : ""} ${className}`.trim()}
    >
      {name && <input type="hidden" name={name} value={value || ""} />}
      <button
        type="button"
        className="custom-select-trigger"
        aria-label={ariaLabel || placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleKeyDown}
      >
        <span className={selected ? "" : "custom-select-placeholder"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="custom-select-menu" role="listbox">
          {placeholder && (
            <button
              type="button"
              role="option"
              aria-selected={!value}
              className={`custom-select-option ${!value ? "custom-select-option-selected" : ""}`}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                choose({ value: "", label: placeholder });
              }}
            >
              <span>{placeholder}</span>
            </button>
          )}
          {normalizedOptions.map((option, index) => {
            const selectedOption = String(option.value) === String(value);
            return (
              <button
                type="button"
                role="option"
                aria-selected={selectedOption}
                className={`custom-select-option ${
                  selectedOption ? "custom-select-option-selected" : ""
                } ${activeIndex === index ? "custom-select-option-active" : ""}`}
                key={option.value}
                onMouseEnter={() => setActiveIndex(index)}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  choose(option);
                }}
              >
                <span>{option.label}</span>
                {selectedOption && <Check size={16} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const padDate = (value) => String(value).padStart(2, "0");

function dateFromValue(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function dateToValue(date) {
  return `${date.getFullYear()}-${padDate(date.getMonth() + 1)}-${padDate(date.getDate())}`;
}

function compareDateValues(left, right) {
  if (!left || !right) return 0;
  return left.localeCompare(right);
}

export function DatePicker({
  value,
  onChange,
  min,
  max,
  required = false,
  disabled = false,
  name,
  "aria-label": ariaLabel = "Seleccionar fecha",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const selected = dateFromValue(value);
    return selected
      ? new Date(selected.getFullYear(), selected.getMonth(), 1)
      : new Date();
  });
  const rootRef = useRef(null);

  useEffect(() => {
    const selected = dateFromValue(value);
    if (selected) {
      setMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    }
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  const selectedDate = dateFromValue(value);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthLabel = month.toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });
  const firstDay = new Date(year, monthIndex, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, monthIndex, 1 - mondayOffset);
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    return date;
  });

  const chooseDate = (date) => {
    const nextValue = dateToValue(date);
    if (min && compareDateValues(nextValue, min) < 0) return;
    if (max && compareDateValues(nextValue, max) > 0) return;
    onChange(nextValue);
    setOpen(false);
    window.setTimeout(() => setOpen(false), 0);
  };

  const displayValue = selectedDate
    ? selectedDate.toLocaleDateString("es-MX", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "Seleccionar fecha";

  return (
    <div
      ref={rootRef}
      className={`date-picker ${open ? "date-picker-open" : ""} ${className}`.trim()}
    >
      {name && (
        <input type="hidden" name={name} value={value || ""} required={required} />
      )}
      <button
        type="button"
        className="date-picker-trigger"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <span className={selectedDate ? "" : "date-picker-placeholder"}>
          {displayValue}
        </span>
        <CalendarDays size={17} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="date-picker-calendar"
          role="dialog"
          aria-label={monthLabel}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div className="date-picker-header">
            <button
              type="button"
              className="icon-button date-picker-nav"
              aria-label="Mes anterior"
              onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>{monthLabel}</strong>
            <button
              type="button"
              className="icon-button date-picker-nav"
              aria-label="Mes siguiente"
              onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="date-picker-weekdays" aria-hidden="true">
            {["L", "M", "X", "J", "V", "S", "D"].map((day, index) => (
              <span key={`${day}-${index}`}>{day}</span>
            ))}
          </div>
          <div className="date-picker-grid">
            {days.map((date) => {
              const dateValue = dateToValue(date);
              const outsideMonth = date.getMonth() !== monthIndex;
              const selectedDay =
                selectedDate && dateToValue(selectedDate) === dateValue;
              const disabledByRange =
                (min && compareDateValues(dateValue, min) < 0) ||
                (max && compareDateValues(dateValue, max) > 0);
              const today = dateToValue(new Date()) === dateValue;
              return (
                <button
                  type="button"
                  key={dateValue}
                  className={[
                    "date-picker-day",
                    outsideMonth ? "date-picker-day-outside" : "",
                    selectedDay ? "date-picker-day-selected" : "",
                    today ? "date-picker-day-today" : "",
                  ].filter(Boolean).join(" ")}
                  disabled={disabledByRange}
                  aria-label={date.toLocaleDateString("es-MX", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  onPointerUp={(event) => {
                    event.stopPropagation();
                    chooseDate(date);
                  }}
                  onClick={(event) => {
                    if (event.detail === 0) chooseDate(date);
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
          <div className="date-picker-footer">
            <button type="button" onClick={() => setMonth(new Date())}>
              Mes actual
            </button>
            <button
              type="button"
              className="date-picker-today"
              onClick={() => chooseDate(new Date())}
              disabled={
                (min && compareDateValues(dateToValue(new Date()), min) < 0) ||
                (max && compareDateValues(dateToValue(new Date()), max) > 0)
              }
            >
              Hoy
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
