/** Typed API contracts for the 7th tab Registry & Config Studio. */

export type RegistrySubtab = "datasets" | "models" | "suite-config" | "presets";

export interface RegistryValidationError {
  field: string;
  message: string;
}

export interface DatasetTaskInfo {
  id: string;
  layout_dir: string | null;
  label_strategy: string | null;
  mask_strategy: string | null;
}

export interface DatasetRegistrySchemaResponse {
  unified_data_schema: Record<string, unknown>;
  presets_schema: Record<string, unknown>;
  tasks: DatasetTaskInfo[];
  source_label_schemes: string[];
  label_json_builders: string[];
  dataset_types: string[];
  acquisition_modes: string[];
  container_formats: string[];
  image_formats: string[];
  mask_formats: string[];
  kaggle_owner: string;
  templates: Record<string, Record<string, unknown>>;
}

export interface DatasetRegistryListResponse {
  registry_metadata: Record<string, unknown>;
  datasets: Record<string, Record<string, unknown>>;
  compiled_on_disk: Record<string, boolean>;
}

export interface DatasetValidationResponse {
  valid: boolean;
  errors: RegistryValidationError[];
  warnings: string[];
  yaml_preview: string;
}

export interface SourceProbeResult {
  ref: string;
  scheme: string;
  status: string;
  accessible: boolean;
  message: string;
}

export interface ProbeSourcesResponse {
  results: SourceProbeResult[];
  all_accessible: boolean;
}

export interface DatasetPresetsRegistryResponse {
  version: string;
  default_preset: string;
  presets: Record<string, Record<string, unknown>>;
}

export interface ArchitectureParamSpec {
  name: string;
  type: "boolean" | "integer" | "number" | "array" | "string";
  default: unknown;
  required: boolean;
}

export interface ArchitectureSpec {
  class_name: string;
  params: ArchitectureParamSpec[];
  accepts_var_kwargs: boolean;
  supports_meta_dry_run: boolean;
  compatible_tasks: string[];
}

export interface TrainingRegistrySchemaResponse {
  model_schema: Record<string, unknown>;
  suite_config_schema: Record<string, unknown>;
  presets_schema: Record<string, unknown>;
  architectures: ArchitectureSpec[];
  accelerators: { id: string; label: string; kind: string }[];
  loss_functions: string[];
  optimizers: string[];
  schedulers: string[];
  templates: Record<string, Record<string, unknown>>;
}

export interface ModelRegistryListResponse {
  registry_metadata: Record<string, unknown>;
  models: Record<string, Record<string, unknown>>;
  has_checkpoints: Record<string, boolean>;
}

export interface ModelDatasetCheck {
  dataset: string;
  status: string;
  compatible: boolean;
  task?: string;
  format?: string;
  message?: string;
}

export interface ModelValidationResponse {
  valid: boolean;
  errors: RegistryValidationError[];
  warnings: string[];
  computed_parameters_m: number | null;
  estimated_fp32_mb: number | null;
  frozen_settings_warning: string | null;
  dataset_checks: ModelDatasetCheck[];
  yaml_preview: string;
}

export interface TrainingPresetsRegistryResponse {
  version: string;
  presets: Record<string, Record<string, unknown>>;
}
