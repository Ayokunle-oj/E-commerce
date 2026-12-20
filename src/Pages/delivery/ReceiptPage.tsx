import { useState } from "react";
import { useParams } from "react-router-dom";
import { Download, FileText, PackageX } from "lucide-react";
import PageHeader from "../profile/PageHeader";
import EmptyState from "../../Components/Ui/EmptyState";
import { Button, ButtonLink } from "../../Components/Ui/Button";
import LoadError from "../../Components/skeleton/LoadError";
import SkeletonRegion from "../../Components/skeleton/SkeletonRegion";
import { Skeleton } from "../../Components/skeleton/Skeleton";
import Receipt from "../../Components/delivery/Receipt";
import PaymentNote from "../../Components/delivery/PaymentNote";
import { useOrderTracking } from "../../Components/delivery/useOrderTracking";
import { downloadReceiptPdf } from "../../Components/delivery/receiptPdf";
import "./receiptPage.css";

/** /account/orders/:orderId/receipt. The receipt, payment safety note, download and policy link. */
function ReceiptPage() {
  const { orderId = "" } = useParams();
  const { state, reload } = useOrderTracking(orderId, false);
  const backTo = `/account/orders/${orderId}`;
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  if (state.status === "loading") {
    return (
      <>
        <PageHeader title="Receipt" backTo={backTo} />
        <SkeletonRegion label="your receipt" className="receipt-page">
          <Skeleton height={520} radius="md" />
        </SkeletonRegion>
      </>
    );
  }
  if (state.status === "error") {
    return (
      <>
        <PageHeader title="Receipt" backTo={backTo} />
        <LoadError what="this receipt" onRetry={reload} />
      </>
    );
  }
  if (state.status === "missing") {
    return (
      <>
        <PageHeader title="Receipt" backTo="/account/orders" />
        <EmptyState
          icon={PackageX}
          title="We couldn’t find that order"
          actions={<ButtonLink to="/account/orders">Back to orders</ButtonLink>}
        >
          The order number may be wrong.
        </EmptyState>
      </>
    );
  }

  const { order, snapshot } = state;
  const paidAt = snapshot.reachedAt.ordered ?? new Date().toISOString();

  const save = async () => {
    setSaving(true);
    setSaveFailed(false);
    try {
      await downloadReceiptPdf(order, paidAt);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Receipt" backTo={backTo} />
      <div className="receipt-page">
        <Receipt order={order} paidAt={paidAt} />
        <PaymentNote />
        <div className="receipt-page__actions">
          <Button
            onClick={save}
            loading={saving}
            icon={<Download size={16} aria-hidden="true" />}
          >
            Download receipt (PDF)
          </Button>
          {saveFailed && (
            <p className="receipt-page__error" role="alert">
              We couldn’t make the PDF. Please try again.
            </p>
          )}
          <ButtonLink
            to="/refund-policy"
            variant="secondary"
            icon={<FileText size={16} aria-hidden="true" />}
          >
            Return &amp; refund policy
          </ButtonLink>
        </div>
      </div>
    </>
  );
}

export default ReceiptPage;
