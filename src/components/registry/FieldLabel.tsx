import React from "react";
import { HelpTooltip } from "../HelpTooltip";

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  tooltip: string;
  required?: boolean;
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  htmlFor,
  label,
  tooltip,
  required = false,
}) => (
  <div className="registry-label-row">
    <label htmlFor={htmlFor}>
      {label}
      {required && (
        <span className="registry-required-mark" aria-hidden="true">
          *
        </span>
      )}
    </label>
    <HelpTooltip content={tooltip} />
  </div>
);
