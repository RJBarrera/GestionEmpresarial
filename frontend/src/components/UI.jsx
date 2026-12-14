import { useEffect, useRef, useState } from "react";
import {
  X,
  Inbox,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Check,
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
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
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
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, [open]);

  useEffect(() => {
    const selectedIndex = options.findIndex(
      (option) =>
        String(typeof option === "string" ? option : option.value) ===
        String(value),
    );
    setActiveIndex(selectedIndex);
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
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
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
        setActiveIndex((index) =>
          index < 0 ? 0 : index,
        );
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
      event.preventDefault();
      choose(normalizedOptions[activeIndex]);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`custom-select ${open ? "custom-select-open" : ""} ${className}`.trim()}
    >
      <select
        name={name}
        value={value}
        required={required}
        disabled={disabled}
        tabIndex="-1"
        aria-hidden="true"
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="" disabled={required}>
          {placeholder}
        </option>
        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        ref={buttonRef}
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
              onClick={() => choose({ value: "", label: placeholder })}
            >
              <span>{placeholder}</span>
            </button>
          )}
          {normalizedOptions.map((option, index) => {
            const selectedOption =
              String(option.value) === String(value);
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
                onClick={() => choose(option)}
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
