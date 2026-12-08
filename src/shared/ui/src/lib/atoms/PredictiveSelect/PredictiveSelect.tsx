"use client";

import { usePredictiveSelect } from "./usePredictiveSelect";
import { PredictiveSelectProps } from "./interfaces";

import "./PredictiveSelect.css";

export const PredictiveSelect = ({
  options,
  value,
  onChange,
  placeholder = "Buscar...",
  emptyMessage = "No se encontraron resultados",
  disabled = false,
}: PredictiveSelectProps) => {
  const {
    listboxId,
    selectedOption,
    filteredOptions,
    isOpen,
    activeIndex,
    inputValue,
    handleInputChange,
    handleFocus,
    handleBlur,
    handleKeyDown,
    selectOption,
    setActiveIndex,
  } = usePredictiveSelect({
    options,
    value,
    onChange,
    disabled,
  });

  return (
    <div className="predictive-select">
      <input
        type="text"
        role="combobox"
        className="predictive-select__input"
        placeholder={placeholder}
        value={inputValue}
        disabled={disabled}
        autoComplete="off"
        aria-label={placeholder}
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        onChange={(event) => handleInputChange(event.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="predictive-select__dropdown"
          aria-label="Opciones disponibles"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <li
                key={option.value}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={selectedOption?.value === option.value}
                className={[
                  "predictive-select__option",
                  activeIndex === index
                    ? "predictive-select__option--active"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option)}
              >
                {option.label}
              </li>
            ))
          ) : (
            <li className="predictive-select__empty" role="presentation">
              {emptyMessage}
            </li>
          )}
        </ul>
      )}
    </div>
  );
};
