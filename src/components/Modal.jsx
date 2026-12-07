import { useEffect, useId, useRef } from "react";
import { Icon } from "./Icon.jsx";

export function Modal({ open, onClose, title, subtitle, wide = false, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose?.();
    };

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutsideRef.current = isOutside(event);
      }
    };

    const handlePointerUp = (event) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        if (pressedOutsideRef.current && isOutside(event)) {
          dialog.close();
        }
        pressedOutsideRef.current = false;
      }
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className={wide ? "erp-dialog wide" : "erp-dialog"}
      aria-labelledby={titleId}
      {...{ closedby: "any" }}
    >
      {open ? (
        <div className="dialog-body">
          <header className="dialog-head">
            <div>
              {subtitle ? <p className="eyebrow">{subtitle}</p> : null}
              <h1 id={titleId} className="dialog-title">
                {title}
              </h1>
            </div>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close dialog"
              onClick={() => dialogRef.current?.close()}
            >
              <Icon name="close" />
            </button>
          </header>
          <div className="dialog-content">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}
