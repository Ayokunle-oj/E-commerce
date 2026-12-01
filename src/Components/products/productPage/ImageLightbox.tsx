import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import "./imageLightbox.css";

interface ImageLightboxProps {
  open: boolean;
  images: string[];
  index: number;
  name: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

// Built on the native <dialog>: the browser gives the focus trap, Esc and focus return.
function ImageLightbox({ open, images, index, name, onIndexChange, onClose }: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={`${name}, enlarged photo`}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <LightboxBody
          images={images}
          index={index}
          name={name}
          onIndexChange={onIndexChange}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

type BodyProps = Omit<ImageLightboxProps, "open">;

function LightboxBody({ images, index, name, onIndexChange, onClose }: BodyProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const focal = useRef({ x: 0.5, y: 0.5 });
  const [zoomed, setZoomed] = useState(false);
  const total = images.length;

  // After zooming in, scroll so the spot that was clicked stays under the finger or cursor
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !zoomed) return;
    stage.scrollLeft = focal.current.x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = focal.current.y * stage.scrollHeight - stage.clientHeight / 2;
  }, [zoomed]);

  function go(next: number) {
    if (next < 0 || next >= total) return;
    setZoomed(false);
    onIndexChange(next);
  }

  function toggleZoom(e: ReactMouseEvent<HTMLImageElement>) {
    if (!zoomed) {
      const rect = e.currentTarget.getBoundingClientRect();
      focal.current = {
        x: rect.width ? (e.clientX - rect.left) / rect.width : 0.5,
        y: rect.height ? (e.clientY - rect.top) / rect.height : 0.5,
      };
    } else {
      focal.current = { x: 0.5, y: 0.5 };
    }
    setZoomed((z) => !z);
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") go(index - 1);
    else if (e.key === "ArrowRight") go(index + 1);
  }

  return (
    <div className="lightbox__panel" onKeyDown={handleKeyDown}>
      <header className="lightbox__bar">
        <p className="lightbox__count">
          {index + 1} / {total}
        </p>
        <div className="lightbox__tools">
          <button
            type="button"
            className="lightbox__button"
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            aria-pressed={zoomed}
            onClick={() => {
              focal.current = { x: 0.5, y: 0.5 };
              setZoomed((z) => !z);
            }}
          >
            {zoomed ? <ZoomOut size={20} aria-hidden="true" /> : <ZoomIn size={20} aria-hidden="true" />}
          </button>
          <button type="button" className="lightbox__button" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className={`lightbox__stage${zoomed ? " lightbox__stage--zoomed" : ""}`} ref={stageRef}>
        <img
          className={`lightbox__image${zoomed ? " lightbox__image--zoomed" : ""}`}
          src={images[index]}
          alt={`${name}, photo ${index + 1} of ${total}`}
          draggable={false}
          onClick={toggleZoom}
        />
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            aria-label="Previous photo"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            aria-label="Next photo"
            disabled={index === total - 1}
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

export default ImageLightbox;
