import React, { useRef, useState } from "react";

export interface HelpTooltipProps {
  content: string;
  position?: "top" | "bottom" | "left" | "right";
  className?: string;
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({
  content,
  position = "top",
  className = "",
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [resolvedPosition, setResolvedPosition] = useState<"top" | "bottom" | "left" | "right">(position);
  const [alignEdge, setAlignEdge] = useState<"center" | "left" | "right">("center");
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const handleShow = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const modalContainer = triggerRef.current.closest(".modal-body, .modal-header");
      const containerRect = modalContainer ? modalContainer.getBoundingClientRect() : null;
      const containerTop = containerRect ? containerRect.top : 0;
      const containerBottom = containerRect ? containerRect.bottom : window.innerHeight;
      const containerLeft = containerRect ? containerRect.left : 0;
      const containerRight = containerRect ? containerRect.right : window.innerWidth;

      // Auto-flip from top to bottom if too close to the top of the viewport or enclosing modal
      if (position === "top" && rect.top - containerTop < 96) {
        setResolvedPosition("bottom");
      } else if (position === "bottom" && containerBottom - rect.bottom < 96) {
        setResolvedPosition("top");
      } else {
        setResolvedPosition(position);
      }

      // Auto-align horizontally so bubbles never clip or trigger scrollbars inside modals
      if (containerRight - rect.right < 160) {
        setAlignEdge("right");
      } else if (rect.left - containerLeft < 160) {
        setAlignEdge("left");
      } else {
        setAlignEdge("center");
      }
    }
    setIsVisible(true);
  };

  const handleHide = () => {
    setIsVisible(false);
  };

  return (
    <span className={`help-tooltip-container ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        className="help-icon-btn"
        aria-label={`Help info: ${content}`}
        onMouseEnter={handleShow}
        onMouseLeave={handleHide}
        onFocus={handleShow}
        onBlur={handleHide}
      >
        <span className="help-icon-glyph" aria-hidden="true">?</span>
      </button>

      {isVisible && (
        <span
          role="tooltip"
          className={`help-tooltip-bubble help-tooltip-${resolvedPosition}${
            alignEdge === "right"
              ? " help-tooltip-align-right"
              : alignEdge === "left"
                ? " help-tooltip-align-left"
                : ""
          }`}
        >
          {content}
        </span>
      )}
    </span>
  );
};

export default HelpTooltip;
