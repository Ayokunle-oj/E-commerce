import { CloudOff, RefreshCw } from "lucide-react";
import EmptyState from "../Ui/EmptyState";
import { Button } from "../Ui/Button";
import "./loadError.css";

interface LoadErrorProps {
  /** What failed to load, as a short phrase: "products", "your cart". */
  what?: string;
  onRetry?: () => void;
}

/**
 * Shown when a request fails. A failure is not a loading state: the animation stops,
 * the person is told, and can try again. Built from the app's own EmptyState and Button.
 */
function LoadError({ what = "this page", onRetry }: LoadErrorProps) {
  return (
    <div className="load-error" role="alert">
      <EmptyState
        icon={CloudOff}
        title={`We couldn’t load ${what}`}
        actions={
          onRetry ? (
            <Button
              onClick={onRetry}
              icon={<RefreshCw size={16} aria-hidden="true" />}
            >
              Try again
            </Button>
          ) : undefined
        }
      >
        Check your connection and try again.
      </EmptyState>
    </div>
  );
}

export default LoadError;
