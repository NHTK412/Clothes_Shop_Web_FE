import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Compact 3-line action menu button for Admin tables.
 * Uses a document.body Portal with fixed coordinates so it never clips inside overflow-x-auto tables.
 * Opens on hover (desktop) and toggles on click (touch/keyboard).
 */
const ActionMenu = ({ items = [] }) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, openUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const visibleItems = items.filter(Boolean);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = visibleItems.length * 36 + 16;
    const openUp = window.innerHeight - rect.bottom < estimatedHeight + 12 && rect.top > estimatedHeight;
    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.right,
      openUp,
    });
  };

  const openMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    updatePosition();
    setOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 120);
  };

  useEffect(() => {
    if (!open) return undefined;

    const handleOutsideClick = (event) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target) &&
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => setOpen(false);

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  if (visibleItems.length === 0) return null;

  return (
    <div
      className="inline-flex justify-end"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label="Thao tác"
        aria-expanded={open}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/80 bg-surface-container-lowest text-on-surface-variant transition-colors hover:border-primary/40 hover:bg-surface-container hover:text-primary"
      >
        <span className="material-symbols-outlined text-[18px]">menu</span>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            onMouseEnter={openMenu}
            onMouseLeave={scheduleClose}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              transform: coords.openUp ? "translate(-100%, -100%)" : "translateX(-100%)",
              zIndex: 9999,
            }}
            className="min-w-[168px] rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5 shadow-xl"
          >
            {visibleItems.map((item, idx) => (
              <button
                key={item.key ?? item.label ?? idx}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  item.danger
                    ? "text-error hover:bg-error-container/50"
                    : "text-on-surface hover:bg-surface-container hover:text-primary"
                }`}
              >
                {item.icon ? (
                  <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                ) : null}
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

export default ActionMenu;
