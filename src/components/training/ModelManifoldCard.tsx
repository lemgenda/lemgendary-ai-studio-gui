import React from "react";
import { HelpTooltip } from "../HelpTooltip";
import { ModelItem } from "../../api/types";
import { TrainingStatusBadge } from "./TrainingStatusBadge";
import { VariationBadges } from "./VariationBadges";
import { ModelMetricsSection } from "./ModelMetricsSection";
import { BatchSizeSelector } from "./BatchSizeSelector";
import { ModelCardActionHandlers, ModelCardActions } from "./ModelCardActions";
import { OverrideFrozenToggle } from "./OverrideFrozenToggle";
import { ValidationBanner } from "../common/ValidationBanner";

export interface ModelManifoldCardProps extends ModelCardActionHandlers {
  model: ModelItem;
  isCurrentlyTrainingThis: boolean;
  isBusy: boolean;
  actionBusyKey: string | null;
  isTargetPinned: boolean;
  onToggleTargetPin: () => void;
  generatingNotebookModel: string | null;
  trainingSuiteOnline: boolean;
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export const ModelManifoldCard: React.FC<ModelManifoldCardProps> = ({
  model: m,
  isCurrentlyTrainingThis,
  isBusy,
  actionBusyKey,
  isTargetPinned,
  onToggleTargetPin,
  generatingNotebookModel,
  trainingSuiteOnline,
  defaultExpanded = false,
  isExpanded: controlledExpanded,
  onToggleExpand,
  ...actionHandlers
}) => {
  const [selectedBatchSize, setSelectedBatchSize] = React.useState<number | null>(
    m.batch_size ?? null
  );
  // Off by default: a resume with changed frozen settings is refused unless the user opts in.
  const [overrideFrozen, setOverrideFrozen] = React.useState<boolean>(false);

  React.useEffect(() => {
    setSelectedBatchSize(m.batch_size ?? null);
  }, [m.batch_size]);

  // The sidecar could not compute this model's stats: metrics are unknown, never fabricated.
  const statusUnknown = m.training_status === "unknown";
  const [internalExpanded, setInternalExpanded] = React.useState<boolean>(defaultExpanded);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  const handleToggleExpand = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setInternalExpanded((v) => !v);
    }
  };

  return (
    <div
      className={`card card-compact ${isExpanded ? "expanded" : ""} ${isCurrentlyTrainingThis ? "model-card-active" : ""}`}
    >
      {/* 1. Model Name: Full-width collapsible header at the very top */}
      <div className="card-compact-header">
        <button
          type="button"
          onClick={handleToggleExpand}
          aria-expanded={isExpanded}
          className="card-compact-toggle"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`card-compact-chevron ${isExpanded ? "expanded" : ""}`}
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <h4 className="card-compact-title">{m.display_name}</h4>
        </button>
        <HelpTooltip
          content={`Authoritative model key: ${m.key}. Parallel execution mode: ${m.preferred_parallel?.toUpperCase() || "SINGLE"}.`}
        />
      </div>

      {isExpanded && (
        <>

      {/* 2. Training Progress / Status: Full-width directly below Model Name */}
      <div className="card-status-strip">
        <span className="card-status-label">
          Training Progress:
        </span>
        <TrainingStatusBadge model={m} statusUnknown={statusUnknown} />
      </div>

      {/* 2b. Isolated Kaggle Variations Status */}
      <VariationBadges model={m} />

      {/* 3. Metric Specs Rows */}
      <ModelMetricsSection
        model={m}
        statusUnknown={statusUnknown}
        isTargetPinned={isTargetPinned}
        onToggleTargetPin={onToggleTargetPin}
      />

      <BatchSizeSelector
        modelKey={m.key}
        value={selectedBatchSize}
        onChange={setSelectedBatchSize}
        disabled={isBusy || isCurrentlyTrainingThis}
        modelName={m.display_name}
        targetEffectiveBatch={m.target_effective_batch}
      />

      {m.last_refused_settings && (
        <ValidationBanner type="warning" message={m.last_refused_settings} />
      )}

      {/* The QLoRA route of assistant LLMs has no frozen settings guard. */}
      {!m.is_llm && (
        <OverrideFrozenToggle
          id={`train-input-override-frozen-${m.key}`}
          checked={overrideFrozen}
          onChange={setOverrideFrozen}
          disabled={isBusy || isCurrentlyTrainingThis}
          context={m.display_name}
          className="override-frozen-card-row"
        />
      )}

      {/* 4. Action Buttons Toolbar on each card */}
      <ModelCardActions
        model={m}
        isCurrentlyTrainingThis={isCurrentlyTrainingThis}
        isBusy={isBusy}
        actionBusyKey={actionBusyKey}
        generatingNotebookModel={generatingNotebookModel}
        trainingSuiteOnline={trainingSuiteOnline}
        localTrainSettings={{
          batchSize: selectedBatchSize ?? undefined,
          overrideFrozen: !m.is_llm && overrideFrozen,
        }}
        {...actionHandlers}
      />
        </>
      )}
    </div>
  );
};
