import { createContext, useContext, useMemo, useState } from 'react';
import './Tooltip.css';

const TooltipContext = createContext(null);

const TOOLTIP_WIDTH = 290; // keeps the tooltip inside the right edge of the window

function positionNear(event) {
  return {
    x: Math.min(event.clientX + 14, window.innerWidth - TOOLTIP_WIDTH),
    y: event.clientY + 16,
  };
}

/**
 * Provides a single floating tooltip that follows the mouse.
 * Its state lives here, so moving the mouse only re-renders the tooltip,
 * not the components that use it.
 */
export function TooltipProvider({ children }) {
  const [tooltip, setTooltip] = useState({ visible: false, content: null, x: 0, y: 0 });

  const api = useMemo(
    () => ({
      show(event, content) {
        setTooltip({ visible: true, content, ...positionNear(event) });
      },
      move(event) {
        setTooltip((current) => ({ ...current, ...positionNear(event) }));
      },
      hide() {
        setTooltip((current) => ({ ...current, visible: false }));
      },
    }),
    [],
  );

  return (
    <TooltipContext.Provider value={api}>
      {children}
      <div className="tip" style={{ opacity: tooltip.visible ? 1 : 0, left: tooltip.x, top: tooltip.y }}>
        {tooltip.content}
      </div>
    </TooltipContext.Provider>
  );
}

/** Returns { show(event, content), move(event), hide() }. */
export function useTooltip() {
  return useContext(TooltipContext);
}
