"use client";

import { useId, useMemo, useState } from "react";

import { PredictiveSelectOption, PredictiveSelectProps } from "./interfaces";
import { PredictiveSelectValue } from "./types";

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

export const usePredictiveSelect = ({
  options,
  value,
  onChange,
  disabled = false,
}: PredictiveSelectProps) => {
  const generatedId = useId();

  const listboxId = `${generatedId}-listbox`;

  const [internalValue, setInternalValue] = useState<PredictiveSelectValue>("");

  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedValue = value ?? internalValue;

  const selectedOption = useMemo(
    () => options.find((option) => option.value === selectedValue),
    [options, selectedValue]
  );

  const filteredOptions = useMemo(() => {
    const normalizedSearch = normalizeText(searchTerm.trim());

    if (!normalizedSearch) {
      return options;
    }

    return options.filter((option) =>
      normalizeText(option.label).includes(normalizedSearch)
    );
  }, [options, searchTerm]);

  const selectOption = (option: PredictiveSelectOption) => {
    if (disabled) return;

    if (value === undefined) {
      setInternalValue(option.value);
    }

    onChange(option.value);

    setSearchTerm("");
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const handleInputChange = (inputValue: string) => {
    if (disabled) return;
    onChange(inputValue);
    setSearchTerm(inputValue);
    setActiveIndex(-1);
    setIsOpen(true);
  };

  const handleFocus = () => {
    if (disabled) return;

    setSearchTerm("");
    setActiveIndex(-1);
    setIsOpen(true);
  };

  const handleBlur = () => {
    setIsOpen(false);
    setSearchTerm("");
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();

        if (!isOpen) {
          setIsOpen(true);
          return;
        }

        setActiveIndex((current) =>
          Math.min(current + 1, filteredOptions.length - 1)
        );

        break;
      }

      case "ArrowUp": {
        event.preventDefault();

        if (!isOpen) {
          setIsOpen(true);
          return;
        }

        setActiveIndex((current) =>
          current <= 0 ? filteredOptions.length - 1 : current - 1
        );

        break;
      }

      case "Enter": {
        if (!isOpen || activeIndex < 0) return;

        event.preventDefault();

        const option = filteredOptions[activeIndex];

        if (option) {
          selectOption(option);
        }

        break;
      }

      case "Escape": {
        setIsOpen(false);
        setSearchTerm("");
        setActiveIndex(-1);
        break;
      }

      case "Tab": {
        setIsOpen(false);
        break;
      }

      default:
        break;
    }
  };

  return {
    listboxId,
    selectedOption,
    filteredOptions,
    searchTerm,
    isOpen,
    activeIndex,
    disabled,

    inputValue: isOpen ? searchTerm : selectedOption?.label ?? "",

    handleInputChange,
    handleFocus,
    handleBlur,
    handleKeyDown,
    selectOption,
    setActiveIndex,
  };
};
