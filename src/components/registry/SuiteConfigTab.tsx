import React, { useCallback, useEffect, useState } from "react";
import { HelpTooltip } from "../HelpTooltip";
import { FieldLabel } from "./FieldLabel";
import { ValidationBanner } from "../common/ValidationBanner";
import { fetchSuiteConfig, saveSuiteConfig, validateSuiteConfig } from "../../api/client";
import { errorMessage } from "../../utils/logger";

interface SuiteConfigTabProps {
  trainingSuiteOnline: boolean;
}

export const SuiteConfigTab: React.FC<SuiteConfigTabProps> = ({ trainingSuiteOnline }) => {
  const [config, setConfig] = useState<Record<string, unknown> | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [errors, setErrors] = useState<{ field: string; message: string }[]>([]);
  const [banner, setBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadConfig = useCallback(async () => {
    if (!trainingSuiteOnline) return;
    setIsLoading(true);
    setBanner(null);
    try {
      const res = await fetchSuiteConfig();
      setConfig(res.config);
    } catch (err: unknown) {
      setBanner({
        type: "error",
        message: `Failed to load config.yaml: ${errorMessage(err)}. Restart the Training Suite sidecar if it was started before this update.`,
      });
    } finally {
      setIsLoading(false);
    }
  }, [trainingSuiteOnline]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  if (!trainingSuiteOnline) {
    return (
      <ValidationBanner
        type="error"
        message="Training Suite sidecar is offline. Start it from the Dashboard to edit config.yaml."
      />
    );
  }

  if (isLoading && !config) {
    return <p>Loading config.yaml...</p>;
  }

  if (!config) {
    return (
      <div className="registry-detail-pane card">
        <h3>Global Training Suite Configuration (config.yaml)</h3>
        {banner && <ValidationBanner type={banner.type} message={banner.message} />}
        <div className="registry-action-bar">
          <button type="button" className="btn btn-secondary" onClick={loadConfig}>
            Retry Loading config.yaml
          </button>
        </div>
      </div>
    );
  }

  const section = (name: string): Record<string, unknown> =>
    ((config[name] as Record<string, unknown> | undefined) ?? {});

  const updateSection = (sec: string, key: string, value: unknown) => {
    setConfig({
      ...config,
      [sec]: { ...section(sec), [key]: value },
    });
  };

  const hardware = section("hardware");
  const governor = section("governor");
  const manifold = ((governor.manifold as Record<string, unknown> | undefined) ?? {});
  const kaggle = section("kaggle_session");
  const fleet = section("fleet");
  const pathsCfg = section("paths");
  const defaults = section("defaults");
  const trainingBudget = section("training_budget");
  const swa = section("swa");
  const dataCfg = section("data");
  const locality = ((dataCfg.locality as Record<string, unknown> | undefined) ?? {});
  const execution = section("execution");

  const handleValidate = async (): Promise<boolean> => {
    setBanner(null);
    try {
      const res = await validateSuiteConfig(config);
      setErrors(res.errors);
      setPreview(res.yaml_preview);
      return res.valid;
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
      return false;
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setBanner(null);
    try {
      const ok = await handleValidate();
      if (!ok) {
        setIsSaving(false);
        return;
      }
      await saveSuiteConfig(config);
      setBanner({
        type: "success",
        message: "Saved config.yaml with all inline comments preserved and .bak backup created.",
      });
    } catch (err: unknown) {
      setBanner({ type: "error", message: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="registry-detail-pane card">
      <h3>Global Training Suite Configuration (config.yaml)</h3>

      {banner && (
        <ValidationBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      <fieldset className="registry-fieldset">
        <legend>Hardware &amp; Workers</legend>
        <div className="registry-form-grid">
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-hw-device"
              label="Target Device"
              required
              tooltip="Default compute accelerator backend used by the Training Suite (cuda, directml, cpu, mps, or xla)."
            />
            <select
              id="cfg-hw-device"
              className="editor-select"
              value={String(hardware.target_device ?? "cuda")}
              onChange={(e) => updateSection("hardware", "target_device", e.target.value)}
            >
              <option value="cuda">cuda</option>
              <option value="directml">directml</option>
              <option value="cpu">cpu</option>
              <option value="mps">mps</option>
              <option value="xla">xla</option>
            </select>
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-hw-workers"
              label="num_workers"
              required
              tooltip='Number of PyTorch DataLoader worker processes. Set to "auto" to scale based on available CPU cores.'
            />
            <input
              id="cfg-hw-workers"
              type="text"
              className="input-field"
              value={String(hardware.num_workers ?? "auto")}
              onChange={(e) => {
                const v = e.target.value.trim();
                updateSection("hardware", "num_workers", v === "auto" ? "auto" : Number(v));
              }}
            />
          </div>
          <div className="registry-checkbox-row">
            <input
              id="cfg-hw-fp16"
              type="checkbox"
              checked={Boolean(hardware.use_fp16 ?? true)}
              onChange={(e) => updateSection("hardware", "use_fp16", e.target.checked)}
            />
            <label htmlFor="cfg-hw-fp16">Use FP16</label>
            <HelpTooltip content="Enable automatic mixed-precision (FP16) training by default on compatible GPUs." />
          </div>
          <div className="registry-checkbox-row">
            <input
              id="cfg-hw-pin"
              type="checkbox"
              checked={Boolean(hardware.pin_memory ?? true)}
              onChange={(e) => updateSection("hardware", "pin_memory", e.target.checked)}
            />
            <label htmlFor="cfg-hw-pin">Pin Memory</label>
            <HelpTooltip content="Allocate page-locked host memory in DataLoaders for faster asynchronous CPU-to-GPU transfers." />
          </div>
        </div>
      </fieldset>

      <fieldset className="registry-fieldset">
        <legend>Sawtooth Governor &amp; Manifold Defaults</legend>
        <div className="registry-form-grid">
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-stride"
              label="Resolution Stride (px)"
              required
              tooltip="Pixel increment used by the Sawtooth Governor when stepping up progressive training resolution."
            />
            <input
              id="cfg-gov-stride"
              type="number"
              className="input-field"
              value={Number(manifold.resolution_stride ?? 128)}
              onChange={(e) =>
                setConfig({
                  ...config,
                  governor: {
                    ...governor,
                    manifold: { ...manifold, resolution_stride: Number(e.target.value) },
                  },
                })
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-maxres"
              label="Max Resolution (px)"
              required
              tooltip="Upper bound on progressive training crop resolution (must be a multiple of Resolution Stride)."
            />
            <input
              id="cfg-gov-maxres"
              type="number"
              className="input-field"
              value={Number(manifold.max_resolution ?? 1024)}
              onChange={(e) =>
                setConfig({
                  ...config,
                  governor: {
                    ...governor,
                    manifold: { ...manifold, max_resolution: Number(e.target.value) },
                  },
                })
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-initfrac"
              label="Initial Data Fraction"
              required
              tooltip="Starting fraction of the dataset (0.05 to 1.0) exposed at the beginning of manifold curriculum training."
            />
            <input
              id="cfg-gov-initfrac"
              type="number"
              step="0.05"
              className="input-field"
              value={Number(manifold.initial_fraction ?? 0.15)}
              onChange={(e) =>
                setConfig({
                  ...config,
                  governor: {
                    ...governor,
                    manifold: { ...manifold, initial_fraction: Number(e.target.value) },
                  },
                })
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-patience"
              label="Plateau Patience (epochs)"
              required
              tooltip="Consecutive epochs without primary metric improvement before advancing the curriculum or reducing LR."
            />
            <input
              id="cfg-gov-patience"
              type="number"
              className="input-field"
              value={Number(manifold.plateau_patience ?? 6)}
              onChange={(e) =>
                setConfig({
                  ...config,
                  governor: {
                    ...governor,
                    manifold: { ...manifold, plateau_patience: Number(e.target.value) },
                  },
                })
              }
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="registry-fieldset">
        <legend>Kaggle Session, Fleet Sync &amp; Paths</legend>
        <div className="registry-form-grid">
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-kag-hours"
              label="Session Limit (hours)"
              required
              tooltip="Maximum wall-clock runtime budget for a remote Kaggle GPU/TPU session before graceful checkpoint shutdown."
            />
            <input
              id="cfg-kag-hours"
              type="number"
              step="0.5"
              className="input-field"
              value={Number(kaggle.limit_hours ?? 12)}
              onChange={(e) => updateSection("kaggle_session", "limit_hours", Number(e.target.value))}
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-kag-margin"
              label="Stop Margin (minutes)"
              required
              tooltip="Safety buffer before Session Limit to flush checkpoints, upload weights, and cleanly terminate."
            />
            <input
              id="cfg-kag-margin"
              type="number"
              className="input-field"
              value={Number(kaggle.margin_minutes ?? 30)}
              onChange={(e) =>
                updateSection("kaggle_session", "margin_minutes", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-paths-ds"
              label="Relative datasets_root"
              required
              tooltip="Relative path from lemgendary-training-suite to the compiled LemGendaryDatasets directory (absolute paths are rejected)."
            />
            <input
              id="cfg-paths-ds"
              type="text"
              className="input-field"
              value={String(pathsCfg.datasets_root ?? "../LemGendaryDatasets")}
              onChange={(e) => updateSection("paths", "datasets_root", e.target.value)}
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-def-epochs"
              label="Default Epochs"
              required
              tooltip="Fallback total epoch count when a model entry or preset does not specify an explicit epoch budget."
            />
            <input
              id="cfg-def-epochs"
              type="number"
              className="input-field"
              value={Number(defaults.epochs ?? 300)}
              onChange={(e) => updateSection("defaults", "epochs", Number(e.target.value))}
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-loc-win"
              label="Shard Locality window_shards"
              required
              tooltip="Number of WebDataset shards prefetched into the local rolling window cache during streaming training."
            />
            <input
              id="cfg-loc-win"
              type="number"
              className="input-field"
              value={Number(locality.window_shards ?? 4)}
              onChange={(e) =>
                setConfig({
                  ...config,
                  data: {
                    ...dataCfg,
                    locality: { ...locality, window_shards: Number(e.target.value) },
                  },
                })
              }
            />
          </div>
          <div className="registry-checkbox-row">
            <input
              id="cfg-fleet-sync"
              type="checkbox"
              checked={Boolean(fleet.auto_sync ?? true)}
              onChange={(e) => updateSection("fleet", "auto_sync", e.target.checked)}
            />
            <label htmlFor="cfg-fleet-sync">Fleet Auto-Sync</label>
            <HelpTooltip content="Automatically synchronize checkpoints and telemetry across distributed Kaggle/Saturn fleet workers." />
          </div>
          <div className="registry-checkbox-row">
            <input
              id="cfg-swa-enabled"
              type="checkbox"
              checked={Boolean(swa.enabled ?? false)}
              onChange={(e) => updateSection("swa", "enabled", e.target.checked)}
            />
            <label htmlFor="cfg-swa-enabled">Enable SWA</label>
            <HelpTooltip content="Enable Stochastic Weight Averaging (SWA) during the final training phase to improve generalization." />
          </div>
        </div>
      </fieldset>

      <fieldset className="registry-fieldset">
        <legend>Budget Governance, Governor Controls &amp; Execution</legend>
        <div className="registry-form-grid">
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-budget-ext"
              label="Budget Extension Step (epochs)"
              tooltip="When the epoch budget is spent and the governor reports active convergence, extend by this many epochs."
            />
            <input
              id="cfg-budget-ext"
              type="number"
              className="input-field"
              value={Number(trainingBudget.extension_epochs ?? 10)}
              onChange={(e) =>
                updateSection("training_budget", "extension_epochs", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-budget-max-ext"
              label="Max Extension Epochs (0 to disable)"
              tooltip="Upper ceiling on total auto-extended epochs across the training lifecycle. Set to 0 to disable extensions."
            />
            <input
              id="cfg-budget-max-ext"
              type="number"
              className="input-field"
              value={Number(trainingBudget.max_extension_epochs ?? 0)}
              onChange={(e) =>
                updateSection("training_budget", "max_extension_epochs", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-breakout"
              label="Emergency Breakout Threshold"
              tooltip="Fractional quality drop (e.g. 0.10 for 10%) that shatters stabilization locks and recovers weights."
            />
            <input
              id="cfg-gov-breakout"
              type="number"
              step="0.01"
              className="input-field"
              value={Number(governor.emergency_breakout_threshold ?? 0.10)}
              onChange={(e) =>
                updateSection("governor", "emergency_breakout_threshold", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-cooling"
              label="Sharpening Cooling Rate"
              tooltip="Rate of exponential cooling applied to sharpening filters across epochs (e.g. 0.98)."
            />
            <input
              id="cfg-gov-cooling"
              type="number"
              step="0.01"
              className="input-field"
              value={Number(governor.sharpening_cooling_rate ?? 0.98)}
              onChange={(e) =>
                updateSection("governor", "sharpening_cooling_rate", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-lock-epochs"
              label="Stabilization Lock Epochs"
              tooltip="Epoch duration to lock learning rate and batch settings following a plateau recovery jolt."
            />
            <input
              id="cfg-gov-lock-epochs"
              type="number"
              className="input-field"
              value={Number(governor.stabilization_lock_epochs ?? 3)}
              onChange={(e) =>
                updateSection("governor", "stabilization_lock_epochs", Number(e.target.value))
              }
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-gov-logit-clamp"
              label="Logit Clamp Ceiling"
              tooltip="Upper bound on classification or attention logit values to prevent numerical overflow in FP16 (e.g. 10.0)."
            />
            <input
              id="cfg-gov-logit-clamp"
              type="number"
              step="0.5"
              className="input-field"
              value={Number(governor.logit_clamp ?? 10.0)}
              onChange={(e) => updateSection("governor", "logit_clamp", Number(e.target.value))}
            />
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-exec-mode"
              label="Execution Mode"
              tooltip="Suite operating mode: training (full multi-epoch loop), single_epoch_test, or vetting."
            />
            <select
              id="cfg-exec-mode"
              className="editor-select"
              value={String(execution.mode ?? "training")}
              onChange={(e) => updateSection("execution", "mode", e.target.value)}
            >
              <option value="training">training</option>
              <option value="single_epoch_test">single_epoch_test</option>
              <option value="vetting">vetting</option>
            </select>
          </div>
          <div className="registry-field">
            <FieldLabel
              htmlFor="cfg-fleet-gdrive-id"
              label="Google Drive Backup Folder ID"
              tooltip="Google Drive folder ID used for automated cloud backup synchronization."
            />
            <input
              id="cfg-fleet-gdrive-id"
              type="text"
              className="input-field"
              value={String(fleet.google_drive_folder_id ?? "")}
              onChange={(e) => updateSection("fleet", "google_drive_folder_id", e.target.value)}
            />
          </div>
          <div className="registry-checkbox-row">
            <input
              id="cfg-fleet-gdrive-sync"
              type="checkbox"
              checked={Boolean(fleet.google_drive_sync ?? true)}
              onChange={(e) => updateSection("fleet", "google_drive_sync", e.target.checked)}
            />
            <label htmlFor="cfg-fleet-gdrive-sync">Enable Google Drive Backup Sync</label>
            <HelpTooltip content="Synchronize SOTA weights and training vaults to Google Drive when cloud training concludes." />
          </div>
        </div>
      </fieldset>

      {errors.length > 0 && (
        <ul className="registry-error-list" aria-live="polite">
          {errors.map((e, i) => (
            <li key={i}>
              <strong>{e.field}:</strong> {e.message}
            </li>
          ))}
        </ul>
      )}

      {preview && <pre className="registry-yaml-preview">{preview}</pre>}

      <div className="registry-action-bar">
        <button type="button" className="btn btn-secondary" onClick={handleValidate}>
          Validate &amp; Preview YAML
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Suite Config"}
        </button>
      </div>
    </div>
  );
};
