import React, { useCallback, useEffect, useMemo, useState } from "react";
import { HelpTooltip } from "../HelpTooltip";
import { FieldLabel } from "./FieldLabel";
import { ValidationBanner } from "../common/ValidationBanner";
import { ConfirmDialog } from "../common/ConfirmDialog";
import {
  createRegistryModel,
  deleteRegistryModel,
  fetchModels,
  fetchRegistryDatasets,
  fetchRegistryModels,
  fetchTrainingRegistrySchema,
  updateRegistryModel,
  validateRegistryModel,
} from "../../api/client";
import {
  ArchitectureSpec,
  ModelValidationResponse,
  TrainingRegistrySchemaResponse,
} from "../../api/types";
import { useStudioStore } from "../../store/useStudioStore";
import { errorMessage } from "../../utils/logger";

interface ModelsRegistryTabProps {
  trainingSuiteOnline: boolean;
  datasetCompilerOnline: boolean;
  initialKey?: string | null;
}

function emptyModel(): Record<string, unknown> {
  return {
    status: "DATASET_READY",
    name: "",
    class_name: "NAFNet",
    category: "restoration",
    architecture_type: "",
    dataset_type: "restoration",
    datasets: [],
    canonical_format: "webdataset",
    input_size: [3, 256, 256],
    batch_size: "auto",
    learning_rate: 0.0002,
    loss_fn: "l1_charbonnier",
    preferred_parallel: "ddp",
    precision: "amp_fp16",
    optimizer: { type: "adamw", lr: 0.0002, weight_decay: 0.01 },
    lr_schedule: { type: "cosine", warmup_epochs: 5, min_lr: 1.0e-06 },
    checkpoint_policy: { save_best: true, save_last: true, metric: "psnr", mode: "max" },
    export_targets: ["pytorch_fp32", "onnx_fp32", "onnx_fp16"],
    validation_suite: { metrics: ["psnr", "ssim"], primary_metric: "psnr" },
    seed: 42,
    kwargs: {},
  };
}

export const ModelsRegistryTab: React.FC<ModelsRegistryTabProps> = ({
  trainingSuiteOnline,
  datasetCompilerOnline,
  initialKey = null,
}) => {
  const setCachedModels = useStudioStore((s) => s.setCachedModels);
  const [schema, setSchema] = useState<TrainingRegistrySchemaResponse | null>(null);
  const [models, setModels] = useState<Record<string, Record<string, unknown>>>({});
  const [hasCheckpoints, setHasCheckpoints] = useState<Record<string, boolean>>({});
  const [availableDatasets, setAvailableDatasets] = useState<
    Record<string, Record<string, unknown>>
  >({});
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [isNew, setIsNew] = useState<boolean>(false);
  const [draftKey, setDraftKey] = useState<string>("");
  const [draft, setDraft] = useState<Record<string, unknown>>(emptyModel());
  const [templateKey, setTemplateKey] = useState<string>("restoration");
  const [validation, setValidation] = useState<ModelValidationResponse | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState<boolean>(false);
  const [newMetricName, setNewMetricName] = useState<string>("");
  const [newMetricValue, setNewMetricValue] = useState<string>("");

  const loadAll = useCallback(async () => {
    if (!trainingSuiteOnline) return;
    try {
      const [schemaRes, modelsRes] = await Promise.all([
        fetchTrainingRegistrySchema(),
        fetchRegistryModels(),
      ]);
      setSchema(schemaRes);
      setModels(modelsRes.models);
      setHasCheckpoints(modelsRes.has_checkpoints);

      if (datasetCompilerOnline) {
        fetchRegistryDatasets()
          .then((ds) => setAvailableDatasets(ds.datasets))
          .catch(() => undefined);
      }

      const keys = Object.keys(modelsRes.models);
      if (initialKey === "__new__") {
        setIsNew(true);
        setSelectedKey("__new__");
        setDraftKey("custom_model");
        setDraft(structuredClone(schemaRes.templates[templateKey] ?? emptyModel()));
      } else if (initialKey && modelsRes.models[initialKey]) {
        setIsNew(false);
        setSelectedKey(initialKey);
        setDraftKey(initialKey);
        setDraft(structuredClone(modelsRes.models[initialKey]));
      } else if (!selectedKey && keys.length > 0) {
        const first = keys[0];
        setIsNew(false);
        setSelectedKey(first);
        setDraftKey(first);
        setDraft(structuredClone(modelsRes.models[first]));
      }
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    }
  }, [trainingSuiteOnline, datasetCompilerOnline, initialKey, selectedKey, templateKey]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeArch: ArchitectureSpec | undefined = useMemo(() => {
    const clsName = String(draft.class_name ?? "");
    return schema?.architectures.find((a) => a.class_name === clsName);
  }, [schema, draft.class_name]);

  const datasetOptions = useMemo(() => {
    return Object.entries(availableDatasets).map(([k, entry]) => {
      const folder = String(entry.modernized_folder ?? `LemGendized${String(entry.name ?? k)}`);
      const task = String(entry.task ?? "restoration");
      return { key: k, folder, task };
    });
  }, [availableDatasets]);

  const selectExisting = (key: string) => {
    setIsNew(false);
    setSelectedKey(key);
    setDraftKey(key);
    setDraft(structuredClone(models[key]));
    setValidation(null);
    setBanner(null);
  };

  const handleStartNew = () => {
    const tpl = schema?.templates[templateKey] ?? emptyModel();
    setIsNew(true);
    setSelectedKey("__new__");
    setDraftKey("new_model");
    setDraft(structuredClone(tpl));
    setValidation(null);
    setBanner(null);
  };

  const handleCloneSelected = () => {
    if (!selectedKey || !models[selectedKey]) return;
    const cloned = structuredClone(models[selectedKey]);
    cloned.name = `${String(cloned.name ?? "")} (Copy)`;
    setIsNew(true);
    setSelectedKey("__new__");
    setDraftKey(`${selectedKey}_copy`);
    setDraft(cloned);
    setValidation(null);
    setBanner(null);
  };

  const handleDryRunValidate = async (): Promise<ModelValidationResponse | null> => {
    setBanner(null);
    try {
      const res = await validateRegistryModel(draftKey.trim(), draft, isNew);
      setValidation(res);
      if (res.computed_parameters_m !== null) {
        setDraft((prev) => ({ ...prev, parameters_m: res.computed_parameters_m }));
      }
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
      const check = await handleDryRunValidate();
      if (!check || !check.valid) {
        setIsSaving(false);
        return;
      }
      const key = draftKey.trim();
      const payload =
        check.computed_parameters_m !== null
          ? { ...draft, parameters_m: check.computed_parameters_m }
          : draft;
      if (isNew) {
        await createRegistryModel(key, payload);
      } else {
        await updateRegistryModel(key, payload);
      }
      const refreshed = await fetchRegistryModels();
      setModels(refreshed.models);
      setHasCheckpoints(refreshed.has_checkpoints);
      setIsNew(false);
      setSelectedKey(key);
      setBanner({
        type: "success",
        message: `Model '${key}' saved to unified_models_v2.yaml.`,
      });
      fetchModels().then(setCachedModels).catch(() => undefined);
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
      await deleteRegistryModel(selectedKey);
      const refreshed = await fetchRegistryModels();
      setModels(refreshed.models);
      setHasCheckpoints(refreshed.has_checkpoints);
      const nextKey = Object.keys(refreshed.models)[0] ?? "";
      if (nextKey) {
        selectExisting(nextKey);
      } else {
        handleStartNew();
      }
      setBanner({
        type: "success",
        message: `Removed '${selectedKey}' from unified_models_v2.yaml (checkpoints untouched).`,
      });
      fetchModels().then(setCachedModels).catch(() => undefined);
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  if (!trainingSuiteOnline) {
    return (
      <ValidationBanner
        type="error"
        message="Training Suite sidecar is offline. Start it from the Dashboard to edit unified_models_v2.yaml."
      />
    );
  }

  const kwargs = ((draft.kwargs as Record<string, unknown> | undefined) ?? {});
  const optimizer = ((draft.optimizer as Record<string, unknown> | undefined) ?? {});
  const lrSchedule = ((draft.lr_schedule as Record<string, unknown> | undefined) ?? {});
  const valSuite = ((draft.validation_suite as Record<string, unknown> | undefined) ?? {});
  const ckptPolicy = ((draft.checkpoint_policy as Record<string, unknown> | undefined) ?? {});
  const sotaTargets = ((draft.sota_targets as Record<string, unknown> | undefined) ?? {});
  const selectedDatasets = Array.isArray(draft.datasets) ? (draft.datasets as string[]) : [];
  const exportTargets = Array.isArray(draft.export_targets)
    ? (draft.export_targets as string[])
    : [];

  return (
    <div className="registry-split-layout">
      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        id="registry-dialog-delete-model"
        title="Delete model from registry?"
        message={`Removes '${selectedKey}' from unified_models_v2.yaml after creating a .bak backup. Checkpoints in LemGendaryModels/ are never deleted.`}
        confirmLabel="Delete Registry Entry"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      <aside className="card registry-master-pane" aria-label="Registered models">
        <div className="registry-master-controls">
          <div className="registry-label-row">
            <label htmlFor="mod-reg-select">Existing Model</label>
            <HelpTooltip content="Select an existing model from unified_models_v2.yaml to inspect, edit, or delete." />
          </div>
          <select
            id="mod-reg-select"
            className="editor-select"
            value={isNew ? "" : selectedKey}
            onChange={(e) => {
              if (e.target.value) selectExisting(e.target.value);
            }}
          >
            {Object.keys(models).length === 0 ? (
              <option value="">No models loaded</option>
            ) : (
              Object.keys(models)
                .sort()
                .map((k) => {
                  const entry = models[k];
                  return (
                    <option key={k} value={k}>
                      {k} ({String(entry?.class_name ?? "?")} | {String(entry?.category ?? "?")}
                      {hasCheckpoints[k] ? " | Checkpoints" : ""})
                    </option>
                  );
                })
            )}
          </select>

          {isNew && (
            <>
              <div className="registry-label-row">
                <label htmlFor="mod-reg-template">New Model Template</label>
                <HelpTooltip content="Pre-fills required fields for a new model entry using a canonical architecture template." />
              </div>
              <select
                id="mod-reg-template"
                className="editor-select"
                value={templateKey}
                onChange={(e) => {
                  const next = e.target.value;
                  setTemplateKey(next);
                  const tmpl = schema?.templates[next] ?? emptyModel();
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
              + New Model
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

      <section className="card registry-detail-pane" aria-label="Model specification editor">
        <div className="registry-detail-header">
          <h3>{isNew ? "New Model Entry" : `Editing Model: ${selectedKey}`}</h3>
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
          <legend>Identity &amp; Factory Architecture</legend>
          <div className="registry-form-grid">
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="mod-field-key">
                  Model Key<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Unique snake_case key in unified_models_v2.yaml (2-64 chars). Immutable after creation." />
              </div>
              <input
                id="mod-field-key"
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
                <label htmlFor="mod-field-name">
                  Display Name<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Human-readable model name displayed on Training Suite cards and model cards." />
              </div>
              <input
                id="mod-field-name"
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
                <label htmlFor="mod-field-class">
                  Factory class_name<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Registered Python architecture class in models/factory.py. Drives kwargs introspection and compatibility checks." />
              </div>
              <select
                id="mod-field-class"
                className="editor-select"
                value={String(draft.class_name ?? "NAFNet")}
                onChange={(e) => setDraft({ ...draft, class_name: e.target.value })}
                required
                aria-required="true"
              >
                {(schema?.architectures ?? []).map((a) => (
                  <option key={a.class_name} value={a.class_name}>
                    {a.class_name} ({a.compatible_tasks.join(", ") || "general"})
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <div className="registry-label-row">
                <label htmlFor="mod-field-cat">
                  Category<span className="registry-required-mark" aria-hidden="true">*</span>
                </label>
                <HelpTooltip content="Model task category used for Training Suite filtering and dataset-task compatibility checks." />
              </div>
              <select
                id="mod-field-cat"
                className="editor-select"
                value={String(draft.category ?? "restoration")}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              >
                {[
                  "forex",
                  "quality",
                  "enhance",
                  "restoration",
                  "super_resolution",
                  "segmentation",
                  "detection",
                  "yolo",
                  "classification",
                  "face",
                  "face_detection",
                  "llm",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-archtype"
                label="Architecture Description"
                required
                tooltip="Human-readable summary of the backbone or model family (e.g. NAFNet-Width32 or YOLOv11-Large)."
              />
              <input
                id="mod-field-archtype"
                type="text"
                className="input-field"
                value={String(draft.architecture_type ?? "")}
                onChange={(e) => setDraft({ ...draft, architecture_type: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-status"
                label="Status"
                tooltip="Lifecycle stage of this model entry. Models marked FROZEN warn before modifying core hyperparameters."
              />
              <select
                id="mod-field-status"
                className="editor-select"
                value={String(draft.status ?? "DATASET_READY")}
                onChange={(e) => setDraft({ ...draft, status: e.target.value })}
              >
                {[
                  "ACTIVE",
                  "TRAINING",
                  "EVALUATING",
                  "PRODUCTION",
                  "FROZEN",
                  "DEPRECATED",
                  "VALIDATED",
                  "DATASET_READY",
                ].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-canonical-fmt"
                label="Canonical Format"
                tooltip="Data container and ingestion paradigm expected by this model (webdataset, directory, huggingface, paired_images)."
              />
              <select
                id="mod-field-canonical-fmt"
                className="editor-select"
                value={String(draft.canonical_format ?? "webdataset")}
                onChange={(e) => setDraft({ ...draft, canonical_format: e.target.value })}
              >
                <option value="webdataset">webdataset</option>
                <option value="directory">directory</option>
                <option value="huggingface">huggingface</option>
                <option value="paired_images">paired_images</option>
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-kaggle-accel"
                label="Kaggle Accelerator"
                tooltip="Preferred cloud accelerator for Kaggle fleet execution (e.g. 'GPU T4 x2', 'GPU P100', 'None', 'TPU VM v3-8')."
              />
              <input
                id="mod-field-kaggle-accel"
                type="text"
                className="input-field"
                value={String(draft.kaggle_accelerator ?? "GPU T4 x2")}
                onChange={(e) => setDraft({ ...draft, kaggle_accelerator: e.target.value })}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-val-res"
                label="Validation Resolution (px)"
                tooltip="Resolution used during validation passes. Leave blank or 0 to match training input resolution."
              />
              <input
                id="mod-field-val-res"
                type="number"
                className="input-field"
                value={draft.val_resolution ? Number(draft.val_resolution) : ""}
                placeholder="e.g. 256"
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  setDraft({ ...draft, val_resolution: val });
                }}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-export-targets"
                label="Export Targets"
                tooltip="Comma-separated compilation export formats (e.g. pytorch_fp32, onnx_fp32, onnx_fp16, openvino_fp16, coreml)."
              />
              <input
                id="mod-field-export-targets"
                type="text"
                className="input-field"
                value={exportTargets.join(", ")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    export_targets: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-academic-ref"
                label="Academic Reference"
                tooltip="Academic publication citation, arXiv ID, or paper URL establishing the foundation of this architecture."
              />
              <input
                id="mod-field-academic-ref"
                type="text"
                className="input-field"
                value={String(draft.academic_reference ?? "")}
                placeholder="arXiv:2204.04661 or conference paper title"
                onChange={(e) => setDraft({ ...draft, academic_reference: e.target.value })}
              />
            </div>
          </div>
        </fieldset>

        {activeArch && activeArch.params.length > 0 && (
          <fieldset className="registry-fieldset">
            <legend>Architecture kwargs ({activeArch.class_name})</legend>
            <div className="registry-form-grid">
              {activeArch.params.map((p) => {
                const rawVal = kwargs[p.name] ?? p.default ?? "";
                const displayVal = Array.isArray(rawVal) ? JSON.stringify(rawVal) : String(rawVal);
                return (
                  <div key={p.name} className="registry-field">
                    <FieldLabel
                      htmlFor={`mod-kw-${p.name}`}
                      label={`${p.name} (${p.type})`}
                      required={p.required}
                      tooltip={`Constructor parameter "${p.name}" (${p.type}) for ${activeArch.class_name}. Default: ${p.default === undefined ? "none" : JSON.stringify(p.default)}.`}
                    />
                    {p.type === "boolean" ? (
                      <input
                        id={`mod-kw-${p.name}`}
                        type="checkbox"
                        checked={Boolean(kwargs[p.name] ?? p.default)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            kwargs: { ...kwargs, [p.name]: e.target.checked },
                          })
                        }
                      />
                    ) : (
                      <input
                        id={`mod-kw-${p.name}`}
                        type="text"
                        className="input-field"
                        value={displayVal}
                        onChange={(e) => {
                          let parsed: unknown = e.target.value;
                          if (p.type === "integer" || p.type === "number") {
                            const n = Number(e.target.value);
                            if (!Number.isNaN(n) && e.target.value.trim() !== "") parsed = n;
                          } else if (p.type === "array") {
                            try {
                              parsed = JSON.parse(e.target.value);
                            } catch {
                              parsed = e.target.value;
                            }
                          }
                          setDraft({
                            ...draft,
                            kwargs: { ...kwargs, [p.name]: parsed },
                          });
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}

        <fieldset className="registry-fieldset">
          <legend>Dataset Binding &amp; Compatibility</legend>
          <div className="registry-form-grid">
            <div className="registry-field registry-field-full">
              <FieldLabel
                htmlFor="mod-field-datasets"
                label="Assigned Datasets (comma-separated modernized folders or keys)"
                required
                tooltip="One or more compiled dataset folders or keys from unified_data.yaml. Compatibility with the selected model category is checked on Dry-Run and Save."
              />
              <input
                id="mod-field-datasets"
                type="text"
                className="input-field"
                value={selectedDatasets.join(", ")}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    datasets: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            {datasetOptions.length > 0 && (
              <div className="registry-field registry-field-full">
                <FieldLabel
                  htmlFor="mod-ds-quickadd"
                  label="Quick-Add Registered Dataset"
                  tooltip="Pick a registered dataset from unified_data.yaml to append its modernized folder to Assigned Datasets."
                />
                <select
                  id="mod-ds-quickadd"
                  className="editor-select"
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !selectedDatasets.includes(val)) {
                      setDraft({ ...draft, datasets: [...selectedDatasets, val] });
                    }
                  }}
                >
                  <option value="">Select dataset from unified_data.yaml...</option>
                  {datasetOptions.map((d) => (
                    <option key={d.key} value={d.folder}>
                      {d.folder} ({d.task})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </fieldset>

        <fieldset className="registry-fieldset">
          <legend>Optimizer, Loss, Precision &amp; Validation</legend>
          <div className="registry-form-grid">
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-loss"
                label="Loss Function"
                required
                tooltip="Primary training objective passed to the loss registry (e.g. l1, emd, cross_entropy, composite_restoration)."
              />
              <select
                id="mod-field-loss"
                className="editor-select"
                value={String(draft.loss_fn ?? "l1")}
                onChange={(e) => setDraft({ ...draft, loss_fn: e.target.value })}
              >
                {(schema?.loss_functions ?? ["l1", "emd", "cross_entropy"]).map((lf) => (
                  <option key={lf} value={lf}>
                    {lf}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-opt"
                label="Optimizer"
                required
                tooltip="Gradient optimization algorithm used during training (adamw is recommended for most vision and transformer models)."
              />
              <select
                id="mod-field-opt"
                className="editor-select"
                value={String(optimizer.type ?? "adamw")}
                onChange={(e) =>
                  setDraft({ ...draft, optimizer: { ...optimizer, type: e.target.value } })
                }
              >
                {(schema?.optimizers ?? ["adamw", "adam", "sgd"]).map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-lr"
                label="Learning Rate"
                required
                tooltip="Base step size for the optimizer before scheduler warmup or decay (typical range 1e-5 to 1e-3)."
              />
              <input
                id="mod-field-lr"
                type="number"
                step="0.00001"
                className="input-field"
                value={Number(optimizer.lr ?? draft.learning_rate ?? 0.0001)}
                onChange={(e) => {
                  const lr = Number(e.target.value);
                  setDraft({
                    ...draft,
                    learning_rate: lr,
                    optimizer: { ...optimizer, lr },
                  });
                }}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-sched"
                label="LR Schedule"
                required
                tooltip="Learning rate decay strategy across epochs (cosine annealing, plateau reduction, linear decay, or constant)."
              />
              <select
                id="mod-field-sched"
                className="editor-select"
                value={String(lrSchedule.type ?? "cosine")}
                onChange={(e) =>
                  setDraft({ ...draft, lr_schedule: { ...lrSchedule, type: e.target.value } })
                }
              >
                {(schema?.schedulers ?? ["cosine", "plateau", "linear", "constant"]).map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-batch"
                label='Batch Size ("auto" or integer)'
                required
                tooltip='Per-step micro-batch size and target effective batch. Set to "auto" to let the Sawtooth VRAM Governor scale batch size dynamically.'
              />
              <input
                id="mod-field-batch"
                type="text"
                className="input-field"
                value={String(draft.batch_size ?? "auto")}
                onChange={(e) => {
                  const v = e.target.value.trim();
                  const opt = (draft.optimization as Record<string, unknown> | undefined) ?? {};
                  if (v === "auto") {
                    setDraft({
                      ...draft,
                      batch_size: "auto",
                    });
                  } else {
                    const num = Number(v);
                    setDraft({
                      ...draft,
                      batch_size: num,
                      optimization: {
                        ...opt,
                        target_effective_batch: num,
                      },
                    });
                  }
                }}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-prec"
                label="Precision"
                required
                tooltip="Numeric precision mode for forward/backward passes (amp_fp16 or amp_bf16 for mixed precision, fp32 for full precision)."
              />
              <select
                id="mod-field-prec"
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
                htmlFor="mod-field-primary"
                label="Primary Validation Metric"
                required
                tooltip="Metric monitored by the monotonic ratchet and checkpoint policy to select the best weights (e.g. psnr, map50, srcc, sharpe)."
              />
              <input
                id="mod-field-primary"
                type="text"
                className="input-field"
                value={String(valSuite.primary_metric ?? ckptPolicy.metric ?? "")}
                onChange={(e) => {
                  const m = e.target.value;
                  const existing = Array.isArray(valSuite.metrics)
                    ? (valSuite.metrics as string[])
                    : [];
                  const nextMetrics = existing.includes(m) || !m ? existing : [m, ...existing];
                  setDraft({
                    ...draft,
                    validation_suite: { ...valSuite, primary_metric: m, metrics: nextMetrics },
                    checkpoint_policy: { ...ckptPolicy, metric: m },
                  });
                }}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-seed"
                label="Seed"
                tooltip="Deterministic PRNG seed used to initialize weights, dataloader shuffling, and augmentation streams."
              />
              <input
                id="mod-field-seed"
                type="number"
                className="input-field"
                value={Number(draft.seed ?? 42)}
                onChange={(e) => setDraft({ ...draft, seed: Number(e.target.value) })}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="registry-fieldset">
          <legend>Benchmark Targets (sota_targets) &amp; Ratchet Metrics</legend>
          <p className="text-secondary" style={{ fontSize: "0.85rem", marginBottom: "0.75rem" }}>
            Define benchmark threshold objectives for this architecture. The post-training target audit and
            monotonic ratchet evaluate all declared targets at the end of each session.
          </p>
          <div className="registry-targets-table-wrapper">
            <table className="registry-targets-table" style={{ width: "100%", marginBottom: "1rem" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left" }}>Metric Name</th>
                  <th style={{ textAlign: "left" }}>SOTA Target Value</th>
                  <th style={{ textAlign: "left" }}>Primary Ratchet</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(sotaTargets).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-muted" style={{ padding: "0.5rem" }}>
                      No specific SOTA targets configured. Add metrics below (e.g. psnr: 34.5, box_iou: 0.72).
                    </td>
                  </tr>
                ) : (
                  Object.entries(sotaTargets).map(([mName, mVal]) => {
                    const isPrimary = (valSuite.primary_metric ?? ckptPolicy.metric) === mName;
                    return (
                      <tr key={mName} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
                        <td style={{ padding: "0.4rem 0.5rem", fontWeight: 600 }}>
                          <code>{mName}</code>
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem" }}>
                          <input
                            type="number"
                            step="any"
                            className="input-field"
                            style={{ width: "130px" }}
                            value={typeof mVal === "number" ? mVal : String(mVal ?? "")}
                            onChange={(e) => {
                              const valNum = Number(e.target.value);
                              const updatedTargets = {
                                ...sotaTargets,
                                [mName]: !Number.isNaN(valNum) ? valNum : e.target.value,
                              };
                              setDraft({ ...draft, sota_targets: updatedTargets });
                            }}
                          />
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem" }}>
                          <button
                            type="button"
                            className={`btn btn-xs ${isPrimary ? "btn-success" : "btn-secondary"}`}
                            onClick={() => {
                              const existingMetrics = Array.isArray(valSuite.metrics)
                                ? (valSuite.metrics as string[])
                                : [];
                              const nextMetrics = existingMetrics.includes(mName)
                                ? existingMetrics
                                : [mName, ...existingMetrics];
                              setDraft({
                                ...draft,
                                validation_suite: { ...valSuite, primary_metric: mName, metrics: nextMetrics },
                                checkpoint_policy: { ...ckptPolicy, metric: mName },
                              });
                            }}
                          >
                            {isPrimary ? "Primary Metric" : "Set as Primary"}
                          </button>
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right" }}>
                          <button
                            type="button"
                            className="btn btn-xs btn-danger"
                            onClick={() => {
                              const next = { ...sotaTargets };
                              delete next[mName];
                              setDraft({ ...draft, sota_targets: next });
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="registry-form-grid" style={{ alignItems: "flex-end" }}>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-add-metric-name"
                label="Add Metric Name"
                tooltip="Metric key (e.g. psnr, ssim, lpips, fid, box_iou, ap50, ap50_95, map50, mae, plcc, srcc, sharpe)."
              />
              <input
                id="mod-field-add-metric-name"
                type="text"
                className="input-field"
                placeholder="e.g. psnr, ap50, mae"
                value={newMetricName}
                onChange={(e) => setNewMetricName(e.target.value)}
              />
            </div>
            <div className="registry-field">
              <FieldLabel
                htmlFor="mod-field-add-metric-val"
                label="Target Value"
                tooltip="Target numeric score to attain SOTA status (e.g. 0.05, 34.5, 0.72)."
              />
              <input
                id="mod-field-add-metric-val"
                type="number"
                step="any"
                className="input-field"
                placeholder="e.g. 0.05"
                value={newMetricValue}
                onChange={(e) => setNewMetricValue(e.target.value)}
              />
            </div>
            <div className="registry-field">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const m = newMetricName.trim().toLowerCase();
                  if (!m) return;
                  const v = Number(newMetricValue);
                  const updatedTargets = {
                    ...sotaTargets,
                    [m]: !Number.isNaN(v) && newMetricValue.trim() !== "" ? v : 0.0,
                  };
                  const existingMetrics = Array.isArray(valSuite.metrics)
                    ? (valSuite.metrics as string[])
                    : [];
                  const nextMetrics = existingMetrics.includes(m) ? existingMetrics : [...existingMetrics, m];
                  setDraft({
                    ...draft,
                    sota_targets: updatedTargets,
                    validation_suite: {
                      ...valSuite,
                      metrics: nextMetrics,
                      primary_metric: valSuite.primary_metric ?? m,
                    },
                    checkpoint_policy: {
                      ...ckptPolicy,
                      metric: ckptPolicy.metric ?? m,
                    },
                  });
                  setNewMetricName("");
                  setNewMetricValue("");
                }}
              >
                + Add SOTA Target
              </button>
            </div>
          </div>

          <div className="registry-form-grid" style={{ marginTop: "0.75rem" }}>
            <div className="registry-field registry-field-full">
              <FieldLabel
                htmlFor="mod-field-sota-note"
                label="SOTA Targets Note"
                tooltip="Context or academic provenance regarding the baseline threshold values for this architecture."
              />
              <input
                id="mod-field-sota-note"
                type="text"
                className="input-field"
                placeholder="e.g. Standard benchmark targets from original paper table"
                value={String(draft.sota_targets_note ?? "")}
                onChange={(e) => setDraft({ ...draft, sota_targets_note: e.target.value })}
              />
            </div>
            <div className="registry-checkbox-row">
              <input
                id="mod-field-sota-provisional"
                type="checkbox"
                checked={Boolean(draft.sota_targets_provisional ?? false)}
                onChange={(e) => setDraft({ ...draft, sota_targets_provisional: e.target.checked })}
              />
              <label htmlFor="mod-field-sota-provisional">SOTA Targets are Provisional</label>
              <HelpTooltip content="Check if target metrics are preliminary estimates subject to empirical revision." />
            </div>
          </div>
        </fieldset>

        {validation && (
          <div aria-live="polite">
            {validation.frozen_settings_warning && (
              <ValidationBanner type="warning" message={validation.frozen_settings_warning} />
            )}
            {validation.computed_parameters_m !== null && (
              <p>
                <strong>Meta-Device Dry-Run:</strong> {validation.computed_parameters_m} M
                parameters (est. FP32 weights {validation.estimated_fp32_mb} MB)
              </p>
            )}
            {validation.dataset_checks.length > 0 && (
              <ul>
                {validation.dataset_checks.map((c, idx) => (
                  <li key={idx}>
                    <strong>{c.dataset}:</strong> {c.compatible ? "Compatible" : "Incompatible"} (
                    {c.status}) - {c.message}
                  </li>
                ))}
              </ul>
            )}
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
          <button type="button" className="btn btn-secondary" onClick={handleDryRunValidate}>
            Dry-Run &amp; Validate Compatibility
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : isNew ? "Create Model" : "Save Model"}
          </button>
        </div>
      </section>
    </div>
  );
};
