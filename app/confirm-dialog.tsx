import type { ReactNode, RefObject } from "react";

const TONE_CLASS = {
  out: "confirm-dialog",
  delete: "confirm-dialog confirm-dialog-delete",
  overflow: "confirm-dialog confirm-dialog-overflow",
  safe: "confirm-dialog confirm-dialog-safe",
};

export function ConfirmDialog({
  dialogRef,
  tone,
  titleId,
  title,
  copy,
  art,
  children,
}: {
  dialogRef: RefObject<HTMLElement | null>;
  tone: keyof typeof TONE_CLASS;
  titleId: string;
  title: ReactNode;
  copy: ReactNode;
  art?: ReactNode;
  children: ReactNode;
}) {
  const copyId = `${titleId}-copy`;
  return (
    <div className="confirm-overlay">
      <section
        ref={dialogRef}
        className={TONE_CLASS[tone]}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={copyId}
      >
        {art}
        <h2 id={titleId}>{title}</h2>
        <p id={copyId}>{copy}</p>
        {children}
      </section>
    </div>
  );
}
