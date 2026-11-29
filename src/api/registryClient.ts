/** API client functions for the Registry & Config Studio tab. */

import { DATASETS_BASE, ENV_BASE, TRAINING_BASE } from "./endpoints";
import { sidecarFetch } from "./http";
import { throwHttpError } from "./request";
import {
  DatasetPresetsRegistryResponse,
  DatasetRegistryListResponse,
  DatasetRegistrySchemaResponse,
  DatasetValidationResponse,
  ModelRegistryListResponse,
  ModelValidationResponse,
  ProbeSourcesResponse,
  TrainingPresetsRegistryResponse,
  TrainingRegistrySchemaResponse,
} from "./registryTypes";

async function jsonOrThrow<T>(res: Response, action: string): Promise<T> {
  if (!res.ok) return throwHttpError(res, action);
  return res.json() as Promise<T>;
}

// --- Dataset Compiler ---

export async function fetchDatasetRegistrySchema(): Promise<DatasetRegistrySchemaResponse> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/schema`);
  return jsonOrThrow(res, "Load dataset registry schema");
}

export async function fetchRegistryDatasets(): Promise<DatasetRegistryListResponse> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/datasets`);
  return jsonOrThrow(res, "Load dataset registry");
}

export async function validateRegistryDataset(
  key: string,
  entry: Record<string, unknown>,
  isNew: boolean
): Promise<DatasetValidationResponse> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/datasets/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, entry, is_new: isNew }),
  });
  return jsonOrThrow(res, "Validate dataset entry");
}

export async function createRegistryDataset(
  key: string,
  entry: Record<string, unknown>
): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/datasets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, entry, is_new: true }),
  });
  return jsonOrThrow(res, `Create dataset ${key}`);
}

export async function updateRegistryDataset(
  key: string,
  entry: Record<string, unknown>
): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/datasets/${encodeURIComponent(key)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entry }),
  });
  return jsonOrThrow(res, `Update dataset ${key}`);
}

export async function deleteRegistryDataset(key: string): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/datasets/${encodeURIComponent(key)}`, {
    method: "DELETE",
  });
  return jsonOrThrow(res, `Delete dataset ${key}`);
}

export async function probeDatasetSources(payload: {
  refs: string[];
  acquisition_mode?: string;
  dataset_type?: string;
  knowledge_sources?: Record<string, unknown>[];
}): Promise<ProbeSourcesResponse> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/probe-sources`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return jsonOrThrow(res, "Probe dataset sources");
}

export async function fetchDatasetPresets(): Promise<DatasetPresetsRegistryResponse> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/presets`);
  return jsonOrThrow(res, "Load dataset presets");
}

export async function setDefaultDatasetPreset(defaultPreset: string): Promise<{ status: string }> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/presets/default`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ default_preset: defaultPreset }),
  });
  return jsonOrThrow(res, "Update default dataset preset");
}

export async function saveDatasetPreset(
  name: string,
  entry: Record<string, unknown>,
  isNew: boolean
): Promise<{ status: string; name: string }> {
  const url = isNew
    ? `${DATASETS_BASE}/api/gui/registry/presets`
    : `${DATASETS_BASE}/api/gui/registry/presets/${encodeURIComponent(name)}`;
  const res = await sidecarFetch(url, {
    method: isNew ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, entry }),
  });
  return jsonOrThrow(res, `Save dataset preset ${name}`);
}

export async function deleteDatasetPreset(name: string): Promise<{ status: string; name: string }> {
  const res = await sidecarFetch(`${DATASETS_BASE}/api/gui/registry/presets/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
  return jsonOrThrow(res, `Delete dataset preset ${name}`);
}

// --- Training Suite ---

export async function fetchTrainingRegistrySchema(): Promise<TrainingRegistrySchemaResponse> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/schema`);
  return jsonOrThrow(res, "Load training registry schema");
}

export async function fetchRegistryModels(): Promise<ModelRegistryListResponse> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/models`);
  return jsonOrThrow(res, "Load model registry");
}

export async function validateRegistryModel(
  key: string,
  entry: Record<string, unknown>,
  isNew: boolean
): Promise<ModelValidationResponse> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/models/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, entry, is_new: isNew }),
  });
  return jsonOrThrow(res, "Validate model entry");
}

export async function createRegistryModel(
  key: string,
  entry: Record<string, unknown>
): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/models`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, entry, is_new: true }),
  });
  return jsonOrThrow(res, `Create model ${key}`);
}

export async function updateRegistryModel(
  key: string,
  entry: Record<string, unknown>
): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/models/${encodeURIComponent(key)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entry }),
  });
  return jsonOrThrow(res, `Update model ${key}`);
}

export async function deleteRegistryModel(key: string): Promise<{ status: string; key: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/models/${encodeURIComponent(key)}`, {
    method: "DELETE",
  });
  return jsonOrThrow(res, `Delete model ${key}`);
}

export async function fetchSuiteConfig(): Promise<{ config: Record<string, unknown> }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/suite-config`);
  return jsonOrThrow(res, "Load config.yaml");
}

export async function validateSuiteConfig(
  config: Record<string, unknown>
): Promise<{ valid: boolean; errors: { field: string; message: string }[]; yaml_preview: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/suite-config/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config }),
  });
  return jsonOrThrow(res, "Validate config.yaml");
}

export async function saveSuiteConfig(config: Record<string, unknown>): Promise<{ status: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/suite-config`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config }),
  });
  return jsonOrThrow(res, "Save config.yaml");
}

export async function fetchTrainingPresets(): Promise<TrainingPresetsRegistryResponse> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/presets`);
  return jsonOrThrow(res, "Load training presets");
}

export async function saveTrainingPreset(
  name: string,
  entry: Record<string, unknown>,
  isNew: boolean
): Promise<{ status: string; name: string }> {
  const url = isNew
    ? `${TRAINING_BASE}/api/gui/registry/presets`
    : `${TRAINING_BASE}/api/gui/registry/presets/${encodeURIComponent(name)}`;
  const res = await sidecarFetch(url, {
    method: isNew ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, entry }),
  });
  return jsonOrThrow(res, `Save training preset ${name}`);
}

export async function deleteTrainingPreset(name: string): Promise<{ status: string; name: string }> {
  const res = await sidecarFetch(`${TRAINING_BASE}/api/gui/registry/presets/${encodeURIComponent(name)}`, {
    method: "DELETE",
  });
  return jsonOrThrow(res, `Delete training preset ${name}`);
}

// --- Environment Manager Backup Restore ---

export async function restoreManifestBackup(
  name: string
): Promise<{ status: string; name: string; bytes_written: number; content: string }> {
  const res = await sidecarFetch(`${ENV_BASE}/api/manifests/restore-backup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return jsonOrThrow(res, `Restore backup for ${name}`);
}
