import React, { useCallback, useEffect, useState } from "react";
import { HelpTooltip } from "../HelpTooltip";
import { FieldLabel } from "./FieldLabel";
import { ValidationBanner } from "../common/ValidationBanner";
import {
  fetchDatasetPresets,
  fetchTrainingPresets,
  saveDatasetPreset,
  saveTrainingPreset,
  setDefaultDatasetPreset,
} from "../../api/client";
import { errorMessage } from "../../utils/logger";

interface PresetsRegistryTabProps {
  datasetCompilerOnline: boolean;
  trainingSuiteOnline: boolean;
}

type PresetTarget = "datasets" | "training";

export const PresetsRegistryTab: React.FC<PresetsRegistryTabProps> = ({
  datasetCompilerOnline,
  trainingSuiteOnline,
}) => {
  const [datasetPresets, setDatasetPresets] = useState<Record<string, Record<string, unknown>>>({});
  const [trainingPresets, setTrainingPresets] = useState<Record<string, Record<string, unknown>>>({});
  const [target, setTarget] = useState<PresetTarget>("datasets");
  const [defaultPreset, setDefaultPreset] = useState<string>("");
  const [selectedName, setSelectedName] = useState<string>("");
  const [draftName, setDraftName] = useState<string>("");
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadPresets = useCallback(async () => {
    setBanner(null);
    const errors: string[] = [];
    let dsMap: Record<string, Record<string, unknown>> = {};
    let dsDefault = "";
    let trMap: Record<string, Record<string, unknown>> = {};

    if (datasetCompilerOnline) {
      try {
        const res = await fetchDatasetPresets();
        dsMap = res.presets;
        dsDefault = res.default_preset;
      } catch (err: unknown) {
        errors.push(`Dataset Compiler presets: ${errorMessage(err)}`);
      }
    }
    if (trainingSuiteOnline) {
      try {
        const res = await fetchTrainingPresets();
        trMap = res.presets;
      } catch (err: unknown) {
        errors.push(`Training Suite presets: ${errorMessage(err)}`);
      }
    }

    setDatasetPresets(dsMap);
    setDefaultPreset(dsDefault);
    setTrainingPresets(trMap);

    if (errors.length > 0) {
      setBanner({ type: "error", message: errors.join(" | ") });
    }

    const dsKeys = Object.keys(dsMap);
    const trKeys = Object.keys(trMap);
    if (dsKeys.length > 0) {
      const first = dsDefault && dsMap[dsDefault] ? dsDefault : dsKeys[0];
      setTarget("datasets");
      setSelectedName(first);
      setDraftName(first);
      setDraft(structuredClone(dsMap[first]));
    } else if (trKeys.length > 0) {
      const first = trKeys[0];
      setTarget("training");
      setSelectedName(first);
      setDraftName(first);
      setDraft(structuredClone(trMap[first]));
    }
  }, [datasetCompilerOnline, trainingSuiteOnline]);

  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  const activeMap = target === "datasets" ? datasetPresets : trainingPresets;

  const selectPreset = (nextTarget: PresetTarget, name: string) => {
    const map = nextTarget === "datasets" ? datasetPresets : trainingPresets;
    setTarget(nextTarget);
    setSelectedName(name);
    setDraftName(name);
    if (map[name]) {
      setDraft(structuredClone(map[name]));
    }
    setBanner(null);
  };

  const handleResetToDefault = () => {
    if (!selectedName || !activeMap[selectedName]) return;
    setDraft(structuredClone(activeMap[selectedName]));
    setBanner({
      type: "success",
      message: `Reset '${selectedName}' fields back to saved preset values.`,
    });
  };

  const handleSave = async () => {
    setBanner(null);
    try {
      const name = draftName.trim();
      if (!name) return;
      if (target === "datasets") {
        await saveDatasetPreset(name, draft, false);
      } else {
        await saveTrainingPreset(name, draft, false);
      }
      await loadPresets();
      setBanner({ type: "success", message: `Preset '${name}' saved to presets.yaml.` });
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    }
  };

  const handleSetDefault = async () => {
    if (target !== "datasets" || !selectedName) return;
    try {
      await setDefaultDatasetPreset(selectedName);
      setDefaultPreset(selectedName);
      setBanner({ type: "success", message: `default_preset set to '${selectedName}'.` });
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    }
  };

  const online = datasetCompilerOnline || trainingSuiteOnline;
  const dsKeys = Object.keys(datasetPresets);
  const trKeys = Object.keys(trainingPresets);
  const selectedComposite = selectedName ? `${target}:${selectedName}` : "";

  return (
    <div className="registry-studio">
      {!online ? (
        <ValidationBanner
          type="error"
          message="Dataset Compiler and Training Suite sidecars are offline. Start them from the Dashboard to edit presets.yaml."
        />
      ) : (
        <div className="registry-split-layout">
          <aside className="card registry-master-pane">
            <div className="registry-master-controls">
              <div className="registry-label-row">
                <label htmlFor="preset-reg-select">Existing Preset</label>
                <HelpTooltip content="Select a Dataset Compiler or Training Suite preset from presets.yaml to edit its parameters." />
              </div>
              <select
                id="preset-reg-select"
                className="editor-select"
                value={selectedComposite}
                onChange={(e) => {
                  const val = e.target.value;
                  const idx = val.indexOf(":");
                  if (idx > 0) {
                    const nextTarget = val.slice(0, idx) as PresetTarget;
                    const name = val.slice(idx + 1);
                    selectPreset(nextTarget, name);
                  }
                }}
              >
                {dsKeys.length === 0 && trKeys.length === 0 ? (
                  <option value="">No presets loaded</option>
                ) : (
                  <>
                    {dsKeys.length > 0 && (
                      <optgroup label="Dataset Compiler Presets (lemgendary-datasets/presets.yaml)">
                        {dsKeys.map((name) => (
                          <option key={`datasets:${name}`} value={`datasets:${name}`}>
                            {name}
                            {defaultPreset === name ? " (Default)" : ""} —{" "}
                            {String(datasetPresets[name]?.title ?? "")}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {trKeys.length > 0 && (
                      <optgroup label="Training Suite Presets (lemgendary-training-suite/presets.yaml)">
                        {trKeys.map((name) => (
                          <option key={`training:${name}`} value={`training:${name}`}>
                            {name} — {String(trainingPresets[name]?.title ?? "")}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </>
                )}
              </select>
            </div>
          </aside>

          <section className="card registry-detail-pane">
            <div className="registry-detail-header">
              <h3>{selectedName ? `Editing Preset: ${selectedName}` : "Preset Editor"}</h3>
              <div className="registry-probe-row">
                {target === "datasets" && selectedName && defaultPreset !== selectedName && (
                  <button type="button" className="btn btn-secondary" onClick={handleSetDefault}>
                    Set as Default Preset
                  </button>
                )}
              </div>
            </div>

            {banner && (
              <ValidationBanner
                type={banner.type}
                message={banner.message}
                onDismiss={() => setBanner(null)}
              />
            )}

            <fieldset className="registry-fieldset">
              <legend>Preset Profile</legend>
              <div className="registry-form-grid">
                <div className="registry-field">
                  <FieldLabel
                    htmlFor="preset-field-name"
                    label="Preset Key"
                    required
                    tooltip="Read-only canonical preset identifier defined in presets.yaml."
                  />
                  <input
                    id="preset-field-name"
                    type="text"
                    className="input-field"
                    value={draftName}
                    disabled
                    onChange={(e) => setDraftName(e.target.value)}
                  />
                </div>
                <div className="registry-field">
                  <FieldLabel
                    htmlFor="preset-field-title"
                    label="Title"
                    required
                    tooltip="Display title shown in the GUI and CLI preset selectors."
                  />
                  <input
                    id="preset-field-title"
                    type="text"
                    className="input-field"
                    value={String(draft.title ?? "")}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </div>
                <div className="registry-field registry-field-full">
                  <FieldLabel
                    htmlFor="preset-field-desc"
                    label="Description"
                    required
                    tooltip="Short summary explaining when to use this preset and what quality or speed trade-offs it enforces."
                  />
                  <input
                    id="preset-field-desc"
                    type="text"
                    className="input-field"
                    value={String(draft.description ?? "")}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  />
                </div>

                {target === "datasets" ? (
                  <>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-ds-fmt"
                        label="Image Format"
                        required
                        tooltip="Target output image codec written into WebDataset shards (webp recommended for compression/quality balance)."
                      />
                      <select
                        id="preset-ds-fmt"
                        className="editor-select"
                        value={String(draft.image_format ?? "webp")}
                        onChange={(e) => setDraft({ ...draft, image_format: e.target.value })}
                      >
                        <option value="webp">webp</option>
                        <option value="jpeg">jpeg</option>
                        <option value="png">png</option>
                        <option value="keep">keep</option>
                      </select>
                    </div>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-ds-qual"
                        label="Image Quality (1-100)"
                        required
                        tooltip="Encoder quality setting (1-100) for lossy formats like WebP and JPEG."
                      />
                      <input
                        id="preset-ds-qual"
                        type="number"
                        className="input-field"
                        value={Number(draft.image_quality ?? 92)}
                        onChange={(e) =>
                          setDraft({ ...draft, image_quality: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-ds-minres"
                        label="Min Resolution (px)"
                        required
                        tooltip="Minimum shortest-side pixel dimension; images smaller than this threshold are rejected during quality vetting."
                      />
                      <input
                        id="preset-ds-minres"
                        type="number"
                        className="input-field"
                        value={Number(draft.min_resolution ?? 256)}
                        onChange={(e) =>
                          setDraft({ ...draft, min_resolution: Number(e.target.value) })
                        }
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-tr-prec"
                        label="Precision"
                        required
                        tooltip="Default numeric precision mode applied when launching a training job with this preset."
                      />
                      <select
                        id="preset-tr-prec"
                        className="editor-select"
                        value={String(draft.precision ?? "amp_fp16")}
                        onChange={(e) => setDraft({ ...draft, precision: e.target.value })}
                      >
                        <option value="fp32">fp32</option>
                        <option value="amp_fp16">amp_fp16</option>
                        <option value="amp_bf16">amp_bf16</option>
                        <option value="int8">int8</option>
                      </select>
                    </div>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-tr-batch"
                        label="Batch Size"
                        required
                        tooltip="Default micro-batch size override used by this training preset."
                      />
                      <input
                        id="preset-tr-batch"
                        type="number"
                        className="input-field"
                        value={Number(draft.batch_size ?? 32)}
                        onChange={(e) =>
                          setDraft({ ...draft, batch_size: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="registry-field">
                      <FieldLabel
                        htmlFor="preset-tr-epochs"
                        label="Epochs"
                        required
                        tooltip="Default total training epochs configured for this preset."
                      />
                      <input
                        id="preset-tr-epochs"
                        type="number"
                        className="input-field"
                        value={Number(draft.epochs ?? 50)}
                        onChange={(e) => setDraft({ ...draft, epochs: Number(e.target.value) })}
                      />
                    </div>
                  </>
                )}
              </div>
            </fieldset>

            <div className="registry-action-bar">
              <button
                id="preset-btn-reset-default"
                type="button"
                className="btn btn-secondary"
                onClick={handleResetToDefault}
                disabled={!selectedName}
              >
                Reset to Default
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSave}
                disabled={!selectedName}
              >
                Save Preset
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
