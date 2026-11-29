import React, { useState } from "react";

/** Local training batch sizes offered on a model card. */
const BATCH_SIZES: readonly number[] = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

/** Select value that defers batch sizing to the registry / resumed checkpoint. */
const AUTO_OPTION = "auto";

/** Select value that switches to the free batch size input. */
const CUSTOM_OPTION = "custom";

interface BatchSizeSelectorProps {
  modelKey: string;
  /** Numeric override, or null to follow the registry / resumed checkpoint (`auto`). */
  value: number | null;
  onChange: (batchSize: number | null) => void;
  disabled: boolean;
  modelName: string;
  /** Recorded effective batch of a resumed run, when known. */
  targetEffectiveBatch?: number | null;
}

/** A positive whole batch size, or null. */
function parseBatchSize(text: string): number | null {
  const value = Number(text);
  return Number.isInteger(value) && value >= 1 ? value : null;
}

/** Batch size of a local training run: Auto (registry), a preset size, or a custom whole number. */
export const BatchSizeSelector: React.FC<BatchSizeSelectorProps> = ({
  modelKey,
  value,
  onChange,
  disabled,
  modelName,
  targetEffectiveBatch,
}) => {
  // Custom entry chosen by the user; a non-preset numeric value also shows the input.
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [customText, setCustomText] = useState<string>(value !== null ? String(value) : "");
  const showCustom = isCustom || (value !== null && !BATCH_SIZES.includes(value));
  const customDisplay = isCustom ? customText : value !== null ? String(value) : "";
  const customInvalid = showCustom && parseBatchSize(customDisplay) === null;
  const effectiveMismatch =
    typeof targetEffectiveBatch === "number" &&
    targetEffectiveBatch > 0 &&
    value !== null &&
    targetEffectiveBatch % value !== 0;

  const handleSelect = (selected: string) => {
    if (selected === AUTO_OPTION) {
      setIsCustom(false);
      onChange(null);
      return;
    }
    if (selected === CUSTOM_OPTION) {
      setIsCustom(true);
      setCustomText(value !== null ? String(value) : "");
      return;
    }
    setIsCustom(false);
    onChange(Number(selected));
  };

  const handleCustom = (text: string) => {
    setIsCustom(true);
    setCustomText(text);
    const parsed = parseBatchSize(text);
    if (parsed !== null) onChange(parsed);
  };

  const selectValue = showCustom
    ? CUSTOM_OPTION
    : value === null
      ? AUTO_OPTION
      : String(value);

  return (
    <div className="batch-selector-wrap">
      <div className="batch-selector-row">
        <span className="batch-selector-label">
          Batch Size:
        </span>
        <div className="row-gap-sm">
          <select
            id={`train-select-batch-${modelKey}`}
            className="batch-control"
            value={selectValue}
            onChange={(e) => handleSelect(e.target.value)}
            disabled={disabled}
            aria-label={`Select local batch size for ${modelName}`}
          >
            <option value={AUTO_OPTION}>Auto (registry)</option>
            {BATCH_SIZES.map((size) => (
              <option key={size} value={String(size)}>
                {size}
              </option>
            ))}
            <option value={CUSTOM_OPTION}>Custom...</option>
          </select>
          {showCustom && (
            <input
              id={`train-input-custom-batch-${modelKey}`}
              type="number"
              min={1}
              step={1}
              className={`batch-control batch-control-custom ${customInvalid ? "batch-control-invalid" : ""}`}
              value={customDisplay}
              onChange={(e) => handleCustom(e.target.value)}
              disabled={disabled}
              aria-label={`Custom local batch size for ${modelName}`}
              aria-invalid={customInvalid}
              title={customInvalid ? "Enter a whole number of 1 or more" : undefined}
            />
          )}
        </div>
      </div>
      {effectiveMismatch && (
        <div className="batch-selector-hint" role="note">
          Switching effective batch {targetEffectiveBatch} -&gt; {value} (governor will auto-accumulate if VRAM requires).
        </div>
      )}
    </div>
  );
};
