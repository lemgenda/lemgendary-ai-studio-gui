import React, { useCallback, useEffect, useState } from "react";
import { HelpTooltip } from "../HelpTooltip";
import { FieldLabel } from "./FieldLabel";
import { ValidationBanner } from "../common/ValidationBanner";
import { ConfirmDialog } from "../common/ConfirmDialog";
import {
  createRegistryDataset,
  deleteRegistryDataset,
  fetchDatasetRegistrySchema,
  fetchDatasets,
  fetchRegistryDatasets,
  probeDatasetSources,
  updateRegistryDataset,
  validateRegistryDataset,
} from "../../api/client";
import {
  DatasetRegistrySchemaResponse,
  DatasetValidationResponse,
  SourceProbeResult,
} from "../../api/types";
import { useStudioStore } from "../../store/useStudioStore";
import { errorMessage } from "../../utils/logger";

interface DatasetsRegistryTabProps {
  datasetCompilerOnline: boolean;
  initialKey?: string | null;
}

function emptyDataset(owner: string): Record<string, unknown> {
  return {
    name: "",
    dataset_type: "vision",
    task: "restoration",
    acquisition_mode: "kaggle",
    kaggle_ref: owner ? `kaggle://${owner}/lemgendizedcustom` : "",
    val_split: 0.12,
    labeling: true,
    vetting: true,
    canonical_format: "webdataset",
    container: { primary: "webdataset" },
    refs: [{ ref: "", tag: "sfw" }],
  };
}

export const DatasetsRegistryTab: React.FC<DatasetsRegistryTabProps> = ({
  datasetCompilerOnline,
  initialKey = null,
}) => {
  const setCachedDatasets = useStudioStore((s) => s.setCachedDatasets);
  const [schema, setSchema] = useState<DatasetRegistrySchemaResponse | null>(null);
  const [datasets, setDatasets] = useState<Record<string, Record<string, unknown>>>({});
  const [compiledOnDisk, setCompiledOnDisk] = useState<Record<string, boolean>>({});
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [isNew, setIsNew] = useState<boolean>(false);
  const [draftKey, setDraftKey] = useState<string>("");
  const [draft, setDraft] = useState<Record<string, unknown>>(emptyDataset(""));
  const [templateKey, setTemplateKey] = useState<string>("vision_restoration");
  const [validation, setValidation] = useState<DatasetValidationResponse | null>(null);
  const [probeResults, setProbeResults] = useState<Record<string, SourceProbeResult>>({});
  const [isProbing, setIsProbing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState<boolean>(false);

  const loadAll = useCallback(async () => {
    if (!datasetCompilerOnline) return;
    try {
      const [schemaRes, listRes] = await Promise.all([
        fetchDatasetRegistrySchema(),
        fetchRegistryDatasets(),
      ]);
      setSchema(schemaRes);
      setDatasets(listRes.datasets);
      setCompiledOnDisk(listRes.compiled_on_disk);
      const keys = Object.keys(listRes.datasets);
      if (initialKey === "__new__") {
        setIsNew(true);
        setSelectedKey("__new__");
        setDraftKey("custom_dataset");
        setDraft(emptyDataset(schemaRes.kaggle_owner));
      } else if (initialKey && listRes.datasets[initialKey]) {
        setIsNew(false);
        setSelectedKey(initialKey);
        setDraftKey(initialKey);
        setDraft(structuredClone(listRes.datasets[initialKey]));
      } else if (!selectedKey && keys.length > 0) {
        const first = keys[0];
        setIsNew(false);
        setSelectedKey(first);
        setDraftKey(first);
        setDraft(structuredClone(listRes.datasets[first]));
      }
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    }
  }, [datasetCompilerOnline, initialKey, selectedKey]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectExisting = (key: string) => {
    setIsNew(false);
    setSelectedKey(key);
    setDraftKey(key);
    setDraft(structuredClone(datasets[key]));
    setValidation(null);
    setProbeResults({});
    setBanner(null);
  };

  const handleStartNew = () => {
    const tpl = schema?.templates[templateKey] ?? emptyDataset(schema?.kaggle_owner ?? "");
    setIsNew(true);
    setSelectedKey("__new__");
    setDraftKey("new_dataset");
    setDraft(structuredClone(tpl));
    setValidation(null);
    setProbeResults({});
    setBanner(null);
  };

  const handleCloneSelected = () => {
    if (!selectedKey || !datasets[selectedKey]) return;
    const cloned = structuredClone(datasets[selectedKey]);
    cloned.name = `${String(cloned.name ?? "")}Copy`;
    setIsNew(true);
    setSelectedKey("__new__");
    setDraftKey(`${selectedKey}_copy`);
    setDraft(cloned);
    setValidation(null);
    setBanner(null);
  };

  const refsList = Array.isArray(draft.refs)
    ? (draft.refs as { ref?: string; tag?: string }[])
    : [];

  const handleProbeAll = async () => {
    setIsProbing(true);
    setBanner(null);
    try {
      const llmPipe = (draft.llm_pipeline as Record<string, unknown> | undefined) ?? undefined;
      const ks = Array.isArray(llmPipe?.knowledge_sources)
        ? (llmPipe.knowledge_sources as Record<string, unknown>[])
        : [];
      const res = await probeDatasetSources({
        refs: refsList.map((r) => String(r.ref ?? "")).filter(Boolean),
        acquisition_mode: String(draft.acquisition_mode ?? ""),
        dataset_type: String(draft.dataset_type ?? ""),
        knowledge_sources: ks,
      });
      const mapped: Record<string, SourceProbeResult> = {};
      for (const item of res.results) {
        mapped[item.ref] = item;
      }
      setProbeResults(mapped);
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    } finally {
      setIsProbing(false);
    }
  };

  const handleValidate = async (): Promise<DatasetValidationResponse | null> => {
    try {
      const res = await validateRegistryDataset(draftKey.trim(), draft, isNew);
      setValidation(res);
      return res;
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
      return null;
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setBanner(null);
    try {
      const check = await handleValidate();
      if (!check || !check.valid) {
        setIsSaving(false);
        return;
      }
      const key = draftKey.trim();
      if (isNew) {
        await createRegistryDataset(key, draft);
      } else {
        await updateRegistryDataset(key, draft);
      }
      const refreshed = await fetchRegistryDatasets();
      setDatasets(refreshed.datasets);
      setCompiledOnDisk(refreshed.compiled_on_disk);
      setIsNew(false);
      setSelectedKey(key);
      setBanner({ type: "success", message: `Dataset '${key}' saved to unified_data.yaml.` });
      fetchDatasets().then(setCachedDatasets).catch(() => undefined);
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setConfirmDeleteOpen(false);
    if (isNew || !selectedKey) return;
    setIsSaving(true);
    setBanner(null);
    try {
      await deleteRegistryDataset(selectedKey);
      const refreshed = await fetchRegistryDatasets();
      setDatasets(refreshed.datasets);
      setCompiledOnDisk(refreshed.compiled_on_disk);
      const nextKey = Object.keys(refreshed.datasets)[0] ?? "";
      if (nextKey) {
        selectExisting(nextKey);
      } else {
        handleStartNew();
      }
      setBanner({
        type: "success",
        message: `Removed '${selectedKey}' from unified_data.yaml (disk shards untouched).`,
      });
      fetchDatasets().then(setCachedDatasets).catch(() => undefined);
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  if (!datasetCompilerOnline) {
    return (
      <ValidationBanner
        type="error"
        message="Dataset Compiler sidecar is offline. Start it from the Dashboard to edit unified_data.yaml."
      />
    );
  }

  return (
    <div className="registry-split-layout">
      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        id="registry-dialog-delete-dataset"
        title="Delete dataset from registry?"
        message={`Removes '${selectedKey}' from unified_data.yaml after creating a .bak backup. Compiled files in LemGendaryDatasets/ are never deleted.`}
        confirmLabel="Delete Registry Entry"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      <aside className="card registry-master-pane" aria-label="Registered datasets">
        <div className="registry-master-controls">
          <div className="registry-label-row">
            <label htmlFor="ds-reg-select">Existing Dataset</label>
            <HelpTooltip content="Select an existing dataset from unified_data.yaml to inspect, edit, or delete." />
          </div>
          <select
            id="ds-reg-select"
            className="editor-select"
            value={isNew ? "" : selectedKey}
            onChange={(e) => {
              if (e.target.value) selectExisting(e.target.value);
            }}
          >
            {Object.keys(datasets).length === 0 ? (
              <option value="">No datasets loaded</option>
            ) : (
              Object.keys(datasets)
                .sort()
                .map((k) => {
                  const entry = datasets[k];
                  return (
                    <option key={k} value={k}>
                      {k} ({String(entry?.task ?? "unknown")} |{" "}
                      {compiledOnDisk[k] ? "Compiled" : "Not compiled"})
                    </option>
                  );
                })
            )}
          </select>

          {isNew && (
            <>
              <div className="registry-label-row">
                <label htmlFor="ds-reg-template">New Dataset Template</label>
                <HelpTooltip content="Pre-fills required fields for a new dataset entry using a canonical task template." />
              </div>
              <select
                id="ds-reg-template"
                className="editor-select"
                value={templateKey}
                onChange={(e) => {
                  const next = e.target.value;
                  setTemplateKey(next);
                  const tmpl = schema?.templates[next] ?? emptyDataset(schema?.kaggle_owner ?? "");
                  setDraft(structuredClone(tmpl));
                }}
              >
                {Object.keys(schema?.templates ?? {}).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </>
          )}

          <div className="registry-probe-row">
            <button type="button" className="btn btn-primary" onClick={handleStartNew}>
              + New Dataset
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCloneSelected}
              disabled={isNew || !selectedKey}
            >
              Duplicate
            </button>
          </div>
        </div>
      </aside>

      <section className="card registry-detail-pane" aria-label="Dataset specification editor">
        <div className="registry-detail-header">
          <h3>{isNew ? "New Dataset Entry" : `Editing Dataset: ${selectedKey}`}</h3>
          {!isNew && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={isSaving}
            >
              Delete Entry
            </button>
          )}
        </div>

        {banner && (
          <ValidationBanner
            type={banner.type}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        )}

        <fieldset className="registry-fieldset">
          <legend>Identity &amp; Task Routing</legend>
          <div className="registry-form-grid">
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="ds-field-key">
                  Dataset Key<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Unique snake_case identifier in unified_data.yaml (2-64 chars: a-z, 0-9, _). Immutable after creation." />
              </div>
              <input
                id="ds-field-key"
                type="text"
                className="input-field"
                value={draftKey}
                disabled={!isNew}
                onChange={(e) => setDraftKey(e.target.value)}
                required
                aria-required="true"
              />
            </div>
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="ds-field-name">
                  Display Name<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="PascalCase dataset name used to derive the default modernized folder (LemGendized<Name>)." />
              </div>
              <input
                id="ds-field-name"
                type="text"
                className="input-field"
                value={String(draft.name ?? "")}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                required
                aria-required="true"
              />
            </div>
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="ds-field-type">
                  Dataset Type<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Domain pipeline type: vision (imagery/shards), forex (OHLCV Parquet), or llm/ai_helper (JSONL instruction)." />
              </div>
              <select
                id="ds-field-type"
                className="editor-select"
                value={String(draft.dataset_type ?? "vision")}
                onChange={(e) => setDraft({ ...draft, dataset_type: e.target.value })}
                required
                aria-required="true"
              >
                {(schema?.dataset_types ?? ["vision", "forex", "ai_helper", "llm"]).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="ds-field-task">
                  Task<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Canonical task from task_taxonomy.json. Controls compiler layout and model-dataset compatibility validation." />
              </div>
              <select
                id="ds-field-task"
                className="editor-select"
                value={String(draft.task ?? "restoration")}
                onChange={(e) => setDraft({ ...draft, task: e.target.value })}
              >
                {(schema?.tasks ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} {t.layout_dir ? `(${t.layout_dir}/)` : "(images only)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-acq"
                label="Acquisition Mode"
                required
                tooltip="Primary source backend used to fetch raw assets during compilation (Kaggle, Hugging Face, GitHub, Google Drive, MT5, or local)."
              />
              <select
                id="ds-field-acq"
                className="editor-select"
                value={String(draft.acquisition_mode ?? "kaggle")}
                onChange={(e) => setDraft({ ...draft, acquisition_mode: e.target.value })}
              >
                {(schema?.acquisition_modes ?? ["kaggle", "hf", "gh", "gdrive", "mt5_terminal", "local"]).map(
                  (m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-kref"
                label="Target Kaggle Ref"
                tooltip="Optional destination Kaggle dataset slug (owner/dataset-slug) where compiled artifacts are published."
              />
              <input
                id="ds-field-kref"
                type="text"
                className="input-field"
                value={String(draft.kaggle_ref ?? "")}
                onChange={(e) => setDraft({ ...draft, kaggle_ref: e.target.value })}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="registry-fieldset">
          <legend>
            Source Links &amp; Non-Destructive Reachability Probe
            <span className="registry-required-mark" aria-hidden="true">
              *
            </span>{" "}
            <HelpTooltip content="At least one source URI (kaggle://, hf://, gh://, gdrive://, or local://) is required. Use Check All Source Links to verify reachability without downloading." />
          </legend>
          <div className="registry-probe-list">
            {refsList.map((item, idx) => {
              const refStr = String(item.ref ?? "");
              const probe = probeResults[refStr];
              return (
                <div key={idx} className="registry-probe-row">
                  <input
                    type="text"
                    className="input-field registry-probe-input"
                    aria-label={`Source URI ${idx + 1}`}
                    value={refStr}
                    placeholder="kaggle://owner/slug or hf://org/repo"
                    onChange={(e) => {
                      const next = [...refsList];
                      next[idx] = { ...next[idx], ref: e.target.value };
                      setDraft({ ...draft, refs: next });
                    }}
                  />
                  <select
                    className="editor-select"
                    aria-label={`Source tag ${idx + 1}`}
                    value={String(item.tag ?? "sfw")}
                    onChange={(e) => {
                      const next = [...refsList];
                      next[idx] = { ...next[idx], tag: e.target.value };
                      setDraft({ ...draft, refs: next });
                    }}
                  >
                    <option value="sfw">sfw</option>
                    <option value="nsfw">nsfw</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      const next = refsList.filter((_, i) => i !== idx);
                      setDraft({ ...draft, refs: next });
                    }}
                  >
                    Remove
                  </button>
                  {probe && (
                    <span
                      className={`registry-probe-badge ${
                        probe.accessible ? "registry-probe-ok" : "registry-probe-fail"
                      }`}
                    >
                      {probe.status}: {probe.message}
                    </span>
                  )}
                </div>
              );
            })}
            <div className="registry-probe-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  setDraft({ ...draft, refs: [...refsList, { ref: "", tag: "sfw" }] })
                }
              >
                + Add Source Ref
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleProbeAll}
                disabled={isProbing}
              >
                {isProbing ? "Probing Sources..." : "Check All Source Links"}
              </button>
            </div>
          </div>
        </fieldset>

        <fieldset className="registry-fieldset">
          <legend>Sampling, Labeling &amp; Container Policy</legend>
          <div className="registry-form-grid">
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-valsplit"
                label="Validation Split (0.0 - 0.99)"
                required
                tooltip="Fraction of compiled samples reserved for the deterministic validation split (typical range 0.05 to 0.20)."
              />
              <input
                id="ds-field-valsplit"
                type="number"
                step="0.01"
                min="0"
                max="0.99"
                className="input-field"
                value={Number(draft.val_split ?? 0.12)}
                onChange={(e) => setDraft({ ...draft, val_split: Number(e.target.value) })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-format"
                label="Canonical Format"
                required
                tooltip="Compiled shard container format written to LemGendaryDatasets (webdataset for vision, parquet for tabular/forex, jsonl for text)."
              />
              <select
                id="ds-field-format"
                className="editor-select"
                value={String(draft.canonical_format ?? "webdataset")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    canonical_format: e.target.value,
                    container: {
                      ...(typeof draft.container === "object" && draft.container ? draft.container : {}),
                      primary: e.target.value,
                    },
                  })
                }
              >
                {(schema?.container_formats ?? ["webdataset", "parquet", "jsonl"]).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-folder"
                label="Modernized Folder"
                tooltip="Output folder name under LemGendaryDatasets/. Leave blank to auto-derive LemGendized<DisplayName>."
              />
              <input
                id="ds-field-folder"
                type="text"
                className="input-field"
                value={String(draft.modernized_folder ?? "")}
                placeholder="Auto: LemGendized<Name>"
                onChange={(e) =>
                  setDraft({ ...draft, modernized_folder: e.target.value || undefined })
                }
              />
            </div>
            <div className="registry-checkbox-row">
              <input
                id="ds-field-labeling"
                type="checkbox"
                checked={Boolean(draft.labeling ?? true)}
                onChange={(e) => setDraft({ ...draft, labeling: e.target.checked })}
              />
              <label htmlFor="ds-field-labeling">Auto-Labeling Enabled</label>
              <HelpTooltip content="Run automated teacher-model captioning, aesthetic scoring, or bounding-box annotation during compilation." />
            </div>
            <div className="registry-checkbox-row">
              <input
                id="ds-field-vetting"
                type="checkbox"
                checked={Boolean(draft.vetting ?? true)}
                onChange={(e) => setDraft({ ...draft, vetting: e.target.checked })}
              />
              <label htmlFor="ds-field-vetting">Quality Vetting Enabled</label>
              <HelpTooltip content="Filter out corrupt, low-resolution, duplicate, or off-distribution samples before writing shards." />
            </div>
          </div>
        </fieldset>

        {draft.dataset_type === "forex" && (
          <fieldset className="registry-fieldset">
            <legend>Forex Time-Series Requirements</legend>
            <div className="registry-form-grid">
              <div className="registry-field">
                <FieldLabel
                  htmlFor="ds-field-pairs"
                  label="Currency Pairs"
                  required
                  tooltip="Comma-separated FX ticker symbols to include in the compiled Parquet dataset (e.g. EURUSD, GBPUSD, USDJPY)."
                />
                <input
                  id="ds-field-pairs"
                  type="text"
                  className="input-field"
                  value={Array.isArray(draft.pairs) ? draft.pairs.join(", ") : ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      pairs: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="registry-field">
                <FieldLabel
                  htmlFor="ds-field-tfs"
                  label="Timeframe Rungs (minutes)"
                  required
                  tooltip="Comma-separated bar intervals in minutes for multi-timeframe feature alignment (e.g. 5, 15, 60, 240)."
                />
                <input
                  id="ds-field-tfs"
                  type="text"
                  className="input-field"
                  value={
                    Array.isArray(draft.timeframe_rungs) ? draft.timeframe_rungs.join(", ") : ""
                  }
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      timeframe_rungs: e.target.value
                        .split(",")
                        .map((s) => Number(s.trim()))
                        .filter((n) => !Number.isNaN(n) && n > 0),
                    })
                  }
                />
              </div>
            </div>
          </fieldset>
        )}

        <fieldset className="registry-fieldset">
          <legend>Dataset Metadata, Provenance &amp; Documentation</legend>
          <div className="registry-form-grid">
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-title"
                label="Dataset Title"
                tooltip="Official human-readable title of the dataset as published or cited."
              />
              <input
                id="ds-field-title"
                type="text"
                className="input-field"
                value={String(draft.title ?? "")}
                placeholder="e.g. DIV2K: High-Resolution Diverse Image Dataset"
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-subtitle"
                label="Subtitle / Summary"
                tooltip="Brief one-line summary describing the contents or focus."
              />
              <input
                id="ds-field-subtitle"
                type="text"
                className="input-field"
                value={String(draft.subtitle ?? "")}
                placeholder="e.g. 1,000 2K high-resolution images for image restoration"
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-author"
                label="Author / Maintainer"
                tooltip="Individual, research laboratory, or organisation that created or curates the dataset."
              />
              <input
                id="ds-field-author"
                type="text"
                className="input-field"
                value={String(draft.author ?? "")}
                placeholder="e.g. ETH Zurich CVL"
                onChange={(e) => setDraft({ ...draft, author: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-license"
                label="License"
                tooltip="Legal license terms governing use and redistribution (e.g. CC-BY-4.0, MIT, Apache-2.0, Non-Commercial)."
              />
              <input
                id="ds-field-license"
                type="text"
                className="input-field"
                value={String(draft.license ?? "")}
                placeholder="e.g. CC-BY-4.0"
                onChange={(e) => setDraft({ ...draft, license: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-storage-size"
                label="Approximate Storage Size"
                tooltip="Estimated storage footprint on disk when compiled (e.g. 4.5 GB, 800 MB, 120 GB)."
              />
              <input
                id="ds-field-storage-size"
                type="text"
                className="input-field"
                value={String(draft.storage_size_approx ?? "")}
                placeholder="e.g. 4.8 GB"
                onChange={(e) => setDraft({ ...draft, storage_size_approx: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="ds-field-keywords"
                label="Keywords (comma-separated)"
                tooltip="Tags for search and catalog discovery (e.g. super-resolution, restoration, bicubic, 2k)."
              />
              <input
                id="ds-field-keywords"
                type="text"
                className="input-field"
                value={Array.isArray(draft.keywords) ? draft.keywords.join(", ") : String(draft.keywords ?? "")}
                placeholder="e.g. super-resolution, vision, bicubic"
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    keywords: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div className="registry-field registry-field-full">
              <FieldLabel
                htmlFor="ds-field-citations"
                label="Academic Citations (comma-separated or bibtex reference)"
                tooltip="Citations or papers to reference when publishing models trained on this dataset."
              />
              <input
                id="ds-field-citations"
                type="text"
                className="input-field"
                value={Array.isArray(draft.citations) ? draft.citations.join(" | ") : String(draft.citations ?? "")}
                placeholder="e.g. Agustsson et al. NTIRE 2017 CVPRW"
                onChange={(e) => {
                  const val = e.target.value;
                  const citationsArr = val.includes("|") ? val.split("|").map((s) => s.trim()).filter(Boolean) : [val.trim()].filter(Boolean);
                  setDraft({ ...draft, citations: citationsArr });
                }}
              />
            </div>
            <div className="registry-checkbox-row">
              <input
                id="ds-field-is-private"
                type="checkbox"
                checked={Boolean(draft.is_private ?? false)}
                onChange={(e) => setDraft({ ...draft, is_private: e.target.checked })}
              />
              <label htmlFor="ds-field-is-private">Private / Internal Dataset</label>
              <HelpTooltip content="Mark true if this dataset contains proprietary, confidential, or private training data." />
            </div>
          </div>
        </fieldset>

        {validation && (
          <div aria-live="polite">
            {validation.errors.length > 0 && (
              <ul className="registry-error-list">
                {validation.errors.map((e, i) => (
                  <li key={i}>
                    <strong>{e.field}:</strong> {e.message}
                  </li>
                ))}
              </ul>
            )}
            <pre className="registry-yaml-preview">{validation.yaml_preview}</pre>
          </div>
        )}

        <div className="registry-action-bar">
          <button type="button" className="btn btn-secondary" onClick={handleValidate}>
            Validate &amp; Preview YAML
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : isNew ? "Create Dataset" : "Save Dataset"}
          </button>
        </div>
      </section>
    </div>
  );
};
