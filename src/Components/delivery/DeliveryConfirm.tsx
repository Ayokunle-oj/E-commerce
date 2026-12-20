import { useCallback, useState, type FormEvent } from "react";
import { CircleCheck, QrCode } from "lucide-react";
import FormField from "../Ui/FormField";
import { Button } from "../Ui/Button";
import QrScanner from "./QrScanner";
import { canScanQr } from "./qrSupport";
import { cleanCode, confirmDelivery } from "../../services/deliveryService";
import "./deliveryConfirm.css";

interface DeliveryConfirmProps {
  orderId: string;
  /** Called after the code is accepted, so the page can reload the order. */
  onConfirmed: () => void;
}

/** Asks for the delivery code, typed or scanned. Shown only after the package has arrived. */
function DeliveryConfirm({ orderId, onConfirmed }: DeliveryConfirmProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);

  const submit = useCallback(
    async (value: string) => {
      if (busy) return;
      if (cleanCode(value) === "") {
        setError("Enter the code from your rider or the package.");
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const result = await confirmDelivery(orderId, value);
        if (result.ok) {
          onConfirmed();
          return;
        }
        if (result.reason === "locked") {
          setError("Too many wrong tries. Please contact support to confirm this delivery.");
        } else if (result.reason === "not_arrived") {
          setError("This package hasn't arrived yet.");
        } else {
          setError(
            `That code didn't match. ${result.attemptsLeft ?? 0} ${result.attemptsLeft === 1 ? "try" : "tries"} left.`,
          );
        }
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setBusy(false);
      }
    },
    [busy, orderId, onConfirmed],
  );

  const onScanned = useCallback(
    (value: string) => {
      setScanning(false);
      setCode(cleanCode(value));
      void submit(value);
    },
    [submit],
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit(code);
  };

  return (
    <section className="delivery-confirm" aria-labelledby="delivery-confirm-title">
      <div className="delivery-confirm__head">
        <CircleCheck size={22} aria-hidden="true" />
        <div>
          <h2 id="delivery-confirm-title" className="delivery-confirm__title">
            Your package has arrived
          </h2>
          <p className="delivery-confirm__text">
            Enter the delivery code, or scan the QR code, to confirm you received it.
          </p>
        </div>
      </div>

      {scanning ? (
        <QrScanner onResult={onScanned} onCancel={() => setScanning(false)} />
      ) : (
        <form className="delivery-confirm__form" onSubmit={onSubmit} noValidate>
          <FormField label="Delivery code" required error={error}>
            {(control) => (
              <input
                {...control}
                name="deliveryCode"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={24}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
            )}
          </FormField>
          <div className="delivery-confirm__actions">
            <Button type="submit" loading={busy}>
              Confirm delivery
            </Button>
            {canScanQr() && (
              <Button
                variant="secondary"
                icon={<QrCode size={16} aria-hidden="true" />}
                onClick={() => setScanning(true)}
              >
                Scan QR code
              </Button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

export default DeliveryConfirm;
