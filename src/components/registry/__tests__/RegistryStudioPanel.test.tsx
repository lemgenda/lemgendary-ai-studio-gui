// @vitest-environment jsdom
import { act } from "react";
import { createRoot, Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RegistryStudioPanel } from "../RegistryStudioPanel";
import { useStudioStore } from "../../../store/useStudioStore";
import * as apiClient from "../../../api/client";

vi.mock("../../../api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../api/client")>();
  return {
    ...actual,
    fetchDatasetRegistrySchema: vi.fn(),
    fetchRegistryDatasets: vi.fn(),
    validateRegistryDataset: vi.fn(),
    createRegistryDataset: vi.fn(),
    updateRegistryDataset: vi.fn(),
    deleteRegistryDataset: vi.fn(),
    probeDatasetSources: vi.fn(),
    fetchDatasets: vi.fn().mockResolvedValue([]),
    fetchDatasetPresets: vi.fn(),
    saveDatasetPreset: vi.fn(),
    deleteDatasetPreset: vi.fn(),
    setDefaultDatasetPreset: vi.fn(),
    fetchTrainingRegistrySchema: vi.fn(),
    fetchRegistryModels: vi.fn(),
    validateRegistryModel: vi.fn(),
    createRegistryModel: vi.fn(),
    updateRegistryModel: vi.fn(),
    deleteRegistryModel: vi.fn(),
    fetchModels: vi.fn().mockResolvedValue([]),
    fetchSuiteConfig: vi.fn(),
    validateSuiteConfig: vi.fn(),
    saveSuiteConfig: vi.fn(),
    fetchTrainingPresets: vi.fn(),
    saveTrainingPreset: vi.fn(),
    deleteTrainingPreset: vi.fn(),
    fetchManifestRegistry: vi.fn().mockResolvedValue([]),
    readManifest: vi.fn().mockResolvedValue({
      name: "unified_data.yaml",
      format: "yaml",
      path: "unified_data.yaml",
      content: "datasets: {}",
    }),
    validateManifest: vi.fn().mockResolvedValue({ valid: true, error: null }),
    saveManifest: vi.fn().mockResolvedValue({ name: "unified_data.yaml", bytes_written: 12 }),
    restoreManifestBackup: vi.fn(),
  };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mocked = vi.mocked(apiClient);

function setupMocks() {
  mocked.fetchDatasetRegistrySchema.mockResolvedValue({
    unified_data_schema: {},
    presets_schema: {},
    tasks: [
      { id: "restoration", layout_dir: "restoration", label_strategy: "paired", mask_strategy: null },
      { id: "quality", layout_dir: "quality", label_strategy: "scores", mask_strategy: null },
    ],
    source_label_schemes: ["paired", "single"],
    label_json_builders: ["default"],
    dataset_types: ["vision", "forex", "text"],
    acquisition_modes: ["download", "local"],
    container_formats: ["webdataset", "parquet", "directory"],
    image_formats: ["png", "jpg"],
    mask_formats: ["png"],
    kaggle_owner: "lemgenda",
    templates: {
      restoration: { name: "TemplateRestorer", task: "restoration", dataset_type: "vision", sources: [] },
    },
  });
  mocked.fetchRegistryDatasets.mockResolvedValue({
    registry_metadata: {},
    datasets: {
      denoise: {
        name: "Denoise",
        task: "restoration",
        dataset_type: "vision",
        canonical_format: "webdataset",
        refs: [{ ref: "kaggle://owner/denoise", tag: "sfw" }],
      },
    },
    compiled_on_disk: { denoise: true },
  });
  mocked.fetchTrainingRegistrySchema.mockResolvedValue({
    model_schema: {},
    suite_config_schema: {},
    presets_schema: {},
    architectures: [
      {
        class_name: "NAFNet",
        params: [{ name: "width", type: "integer", default: 32, required: false }],
        accepts_var_kwargs: true,
        supports_meta_dry_run: true,
        compatible_tasks: ["restoration"],
      },
      {
        class_name: "NIMA_Model",
        params: [{ name: "backbone", type: "string", default: "mobilenet_v3_small", required: false }],
        accepts_var_kwargs: true,
        supports_meta_dry_run: true,
        compatible_tasks: ["quality"],
      },
    ],
    accelerators: [{ id: "gpu-t4x2", label: "Kaggle T4 x2", kind: "gpu" }],
    loss_functions: ["l1_charbonnier", "emd"],
    optimizers: ["adamw", "sgd"],
    schedulers: ["cosine", "linear"],
    templates: {
      restoration: {
        status: "DATASET_READY",
        name: "Custom NAFNet",
        class_name: "NAFNet",
        category: "restoration",
        architecture_type: "NAFNet Restoration",
        dataset_type: "restoration",
        datasets: ["LemGendizedDenoise"],
      },
    },
  });
  mocked.fetchRegistryModels.mockResolvedValue({
    registry_metadata: { models_count: 1 },
    models: {
      naf_demo: {
        status: "DATASET_READY",
        name: "NAFNet Demo",
        class_name: "NAFNet",
        category: "restoration",
        architecture_type: "NAFNet Restoration",
        dataset_type: "restoration",
        datasets: ["denoise"],
        batch_size: 16,
        learning_rate: 0.0002,
        loss_fn: "l1_charbonnier",
        optimizer: { type: "adamw", lr: 0.0002, weight_decay: 0.01 },
        lr_schedule: { type: "cosine", warmup_epochs: 5, min_lr: 1e-6 },
        checkpoint_policy: { save_best: true, save_last: true, metric: "psnr", mode: "max" },
        export_targets: ["pytorch_fp32"],
        validation_suite: { metrics: ["psnr"], primary_metric: "psnr" },
        seed: 42,
        kwargs: { width: 32 },
      },
    },
    has_checkpoints: { naf_demo: false },
  });
  mocked.fetchSuiteConfig.mockResolvedValue({
    config: {
      hardware: { target_device: "cuda", use_fp16: true, use_bf16: true, gpu_vram_gb: 8 },
      governor: {
        vram_safety_threshold: 0.85,
        gradient_checkpointing: false,
        manifold: { window_size_gb: 4.0, locality: { window_shards: 3 } },
      },
      kaggle_session: { limit_hours: 12, margin_minutes: 30, auto_resume: false, max_resumes: 3 },
      fleet: { auto_sync: true },
      paths: { datasets_root: "../LemGendaryDatasets", models_root: "../LemGendaryModels" },
      defaults: { epochs: 50, swa: { enabled: false } },
    },
  });
  mocked.fetchDatasetPresets.mockResolvedValue({
    version: "1.0",
    default_preset: "balanced",
    presets: {
      balanced: {
        name: "balanced",
        title: "Balanced",
        description: "Balanced compilation preset",
        num_workers: 4,
        shard_size_mb: 128,
        compression: "zstd",
        quality: 95,
      },
    },
  });
  mocked.fetchTrainingPresets.mockResolvedValue({
    version: "1.0",
    presets: {
      "quick-sota": {
        name: "quick-sota",
        title: "Quick SOTA",
        description: "Fast convergence preset",
        optimizer: "adamw",
        scheduler: "cosine",
        batch_size: 32,
        epochs: 50,
      },
    },
  });
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function findButton(container: HTMLElement, textMatch: RegExp): HTMLButtonElement {
  const buttons = Array.from(container.querySelectorAll("button"));
  const found = buttons.find((b) => textMatch.test(b.textContent ?? ""));
  if (!found) {
    throw new Error(`Button matching ${textMatch} not found`);
  }
  return found;
}

describe("RegistryStudioPanel", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    setupMocks();
    useStudioStore.setState({
      meshStatus: { envManager: true, datasetCompiler: true, trainingSuite: true },
      registryTarget: null,
    });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const renderPanel = async () => {
    await act(async () => {
      root.render(<RegistryStudioPanel />);
    });
    await flush();
  };

  it("switches across all 4 sub-tabs cleanly", async () => {
    await renderPanel();
    expect(mocked.fetchRegistryDatasets).toHaveBeenCalled();
    expect(container.querySelector("#ds-reg-select")).not.toBeNull();
    expect(container.querySelector("#ds-reg-template")).toBeNull();

    await act(async () => {
      (container.querySelector("#registry-tab-models") as HTMLButtonElement).click();
    });
    await flush();
    expect(mocked.fetchRegistryModels).toHaveBeenCalled();
    expect(container.querySelector("#mod-reg-select")).not.toBeNull();
    expect(container.querySelector("#mod-reg-template")).toBeNull();

    await act(async () => {
      (container.querySelector("#registry-tab-suite-config") as HTMLButtonElement).click();
    });
    await flush();
    expect(mocked.fetchSuiteConfig).toHaveBeenCalled();

    await act(async () => {
      (container.querySelector("#registry-tab-presets") as HTMLButtonElement).click();
    });
    await flush();
    expect(mocked.fetchDatasetPresets).toHaveBeenCalled();
    expect(container.querySelector("#preset-reg-select")).not.toBeNull();
    expect(container.querySelector("#preset-btn-reset-default")).not.toBeNull();
    expect(container.querySelector("#registry-tab-raw-yaml")).toBeNull();
  });

  it("shows dataset validation errors, source probe reachability badges, and 409 delete conflict", async () => {
    mocked.validateRegistryDataset.mockResolvedValue({
      valid: false,
      errors: [{ field: "name", message: "Dataset name is required." }],
      warnings: [],
      yaml_preview: "denoise: {}",
    });
    mocked.probeDatasetSources.mockResolvedValue({
      results: [
        {
          ref: "kaggle://owner/denoise",
          scheme: "kaggle",
          status: "ok",
          accessible: true,
          message: "HTTP 200 OK",
        },
      ],
      all_accessible: true,
    });
    mocked.deleteRegistryDataset.mockRejectedValue(
      new Error("Dataset 'denoise' is referenced by models ['naf_demo'] in unified_models_v2.yaml.")
    );

    await renderPanel();

    await act(async () => {
      findButton(container, /Validate & Preview YAML/i).click();
    });
    await flush();
    expect(container.textContent).toContain("Dataset name is required.");

    await act(async () => {
      findButton(container, /Check All Source Links/i).click();
    });
    await flush();
    expect(container.textContent).toContain("HTTP 200 OK");

    await act(async () => {
      findButton(container, /Delete Entry/i).click();
    });
    await flush();
    await act(async () => {
      findButton(document.body, /Delete Registry Entry/i).click();
    });
    await flush();
    expect(container.textContent).toContain("referenced by models");
  });

  it("displays model compatibility error and meta-device dry-run parameter count", async () => {
    mocked.validateRegistryModel.mockResolvedValue({
      valid: false,
      errors: [
        {
          field: "datasets",
          message: "Architecture 'NIMA_Model' expects ['quality'], but dataset 'denoise' has task 'restoration'.",
        },
      ],
      warnings: [],
      computed_parameters_m: 1.5123,
      estimated_fp32_mb: 5.77,
      frozen_settings_warning: null,
      dataset_checks: [
        {
          dataset: "denoise",
          status: "ready",
          compatible: false,
          task: "restoration",
          format: "webdataset",
          message: "Incompatible task",
        },
      ],
      yaml_preview: "naf_demo: {}",
    });

    await renderPanel();

    await act(async () => {
      (container.querySelector("#registry-tab-models") as HTMLButtonElement).click();
    });
    await flush();

    await act(async () => {
      findButton(container, /Dry-Run & Validate Compatibility/i).click();
    });
    await flush();
    expect(container.textContent).toContain("1.5123 M");
    expect(container.textContent).toContain("Architecture 'NIMA_Model' expects");
  });

  it("saves Training Config (config.yaml) and Presets (presets.yaml)", async () => {
    mocked.validateSuiteConfig.mockResolvedValue({
      valid: true,
      errors: [],
      yaml_preview: "hardware:\n  target_device: cuda",
    });
    mocked.saveSuiteConfig.mockResolvedValue({ status: "saved" });
    mocked.saveDatasetPreset.mockResolvedValue({ status: "saved", name: "balanced" });

    await renderPanel();

    await act(async () => {
      (container.querySelector("#registry-tab-suite-config") as HTMLButtonElement).click();
    });
    await flush();
    await act(async () => {
      findButton(container, /Save Suite Config/i).click();
    });
    await flush();
    expect(mocked.saveSuiteConfig).toHaveBeenCalledTimes(1);

    await act(async () => {
      (container.querySelector("#registry-tab-presets") as HTMLButtonElement).click();
    });
    await flush();
    await act(async () => {
      findButton(container, /Save Preset/i).click();
    });
    await flush();
    expect(mocked.saveDatasetPreset).toHaveBeenCalledTimes(1);
  });
});
