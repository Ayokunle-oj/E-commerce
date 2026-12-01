import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, ImageOff, Maximize2 } from "lucide-react";
import ImageLightbox from "./ImageLightbox";
import "./productGallery.css";

interface ProductGalleryProps {
  images: string[];
  name: string;
  activeIndex: number;
  onActiveChange: (index: number) => void;
}

const DRAG_DEADZONE = 8; // px of sideways movement before it counts as a swipe
const SWIPE_RATIO = 0.18; // share of the width that turns a drag into a page change

// One big picture that slides, with thumbnails and an enlarged view.
// The parent owns the active picture, so choosing a colour can bring up its picture.
function ProductGallery({ images, name, activeIndex, onActiveChange }: ProductGalleryProps) {
  const slides = images.length > 0 ? images : [""];
  const total = slides.length;
  const index = Math.min(Math.max(0, activeIndex), total - 1);

  const frameRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ startX: number; startY: number; active: boolean } | null>(null);
  const moved = useRef(false);
  const firstRender = useRef(true);

  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const [zoomOpen, setZoomOpen] = useState(false);

  const markFailed = (i: number) => setFailed((prev) => new Set(prev).add(i));
  const go = (i: number) => onActiveChange(Math.min(total - 1, Math.max(0, i)));

  // Keep the active thumbnail in view, without moving the whole page
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const list = thumbsRef.current;
    const thumb = list?.children[index] as HTMLElement | undefined;
    if (!list || !thumb) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: thumb.offsetLeft - (list.clientWidth - thumb.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [index]);

  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (total < 2 || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { startX: e.clientX, startY: e.clientY, active: false };
    moved.current = false;
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const frame = frameRef.current;
    if (!d || !frame) return;
    const dx = e.clientX - d.startX;
    if (!d.active) {
      if (Math.abs(dx) < DRAG_DEADZONE) return;
      // A mostly vertical move is the page scrolling, not a swipe
      if (Math.abs(e.clientY - d.startY) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      d.active = true;
      frame.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    moved.current = true;
    const atStart = index === 0 && dx > 0;
    const atEnd = index === total - 1 && dx < 0;
    setDragX(atStart || atEnd ? dx / 4 : dx); // a little resistance at the ends
  }

  function finishDrag(cancelled: boolean) {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    const width = frameRef.current?.clientWidth ?? 0;
    setDragging(false);
    const dx = dragX;
    setDragX(0);
    if (cancelled || width === 0) return;
    if (dx < -width * SWIPE_RATIO) go(index + 1);
    else if (dx > width * SWIPE_RATIO) go(index - 1);
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    }
  }

  function openZoom() {
    // The click that ends a swipe must not open the enlarged view
    if (moved.current) {
      moved.current = false;
      return;
    }
    if (slides[index] && !failed.has(index)) setZoomOpen(true);
  }

  const offset = `calc(${-index * 100}% + ${dragX}px)`;

  return (
    <div className="product-gallery">
      <div className="product-gallery__frame">
        <div
          ref={frameRef}
          className="product-gallery__viewport"
          role="group"
          aria-roledescription="carousel"
          aria-label={`${name}, photos`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => finishDrag(false)}
          onPointerCancel={() => finishDrag(true)}
          onClick={openZoom}
        >
          <div
            className={`product-gallery__strip${dragging ? " product-gallery__strip--dragging" : ""}`}
            style={{ transform: `translateX(${offset})` }}
          >
            {slides.map((src, i) => (
              <div
                className="product-gallery__slide"
                key={`${src}-${i}`}
                aria-hidden={i !== index}
              >
                {src && !failed.has(i) ? (
                  <img
                    className="product-gallery__image"
                    src={src}
                    alt={`${name}, photo ${i + 1} of ${total}`}
                    decoding="async"
                    draggable={false}
                    onError={() => markFailed(i)}
                  />
                ) : (
                  <ImageOff size={40} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              className="product-gallery__arrow product-gallery__arrow--prev"
              aria-label="Previous photo"
              disabled={index === 0}
              onClick={() => go(index - 1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="product-gallery__arrow product-gallery__arrow--next"
              aria-label="Next photo"
              disabled={index === total - 1}
              onClick={() => go(index + 1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <p className="product-gallery__counter" aria-live="polite">
              {index + 1}/{total}
            </p>
          </>
        )}

        {slides[index] && !failed.has(index) && (
          <button
            type="button"
            className="product-gallery__enlarge"
            aria-label="Enlarge photo"
            onClick={() => setZoomOpen(true)}
          >
            <Maximize2 size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {total > 1 && (
        <ul className="product-gallery__thumbs" ref={thumbsRef}>
          {slides.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button
                type="button"
                className={`product-gallery__thumb${i === index ? " product-gallery__thumb--active" : ""}`}
                aria-label={`Show photo ${i + 1} of ${total}`}
                aria-current={i === index}
                onClick={() => go(i)}
              >
                {src && !failed.has(i) ? (
                  <img src={src} alt="" draggable={false} onError={() => markFailed(i)} />
                ) : (
                  <ImageOff size={18} aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <ImageLightbox
        open={zoomOpen}
        images={slides}
        index={index}
        name={name}
        onIndexChange={go}
        onClose={() => setZoomOpen(false)}
      />
    </div>
  );
}

export default ProductGallery;
