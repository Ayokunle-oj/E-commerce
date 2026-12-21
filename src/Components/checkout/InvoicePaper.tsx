import { ArrowRight, Clock } from "lucide-react";
import { formatNaira } from "../../Pages/cart/cartUtils";
import type { Quote } from "../../types/payment";
import "./invoicePaper.css";

interface Props {
  quote: Quote;
  /** Who is buying, and who is selling. Plain text, shown as it is. */
  customerName: string;
  sellerName: string;
  /** True while a new price is loading (for example after a coupon). The paper dims a little. */
  refreshing: boolean;
}

const dateFormat = new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric" });

/** The order as a sheet of paper: every line, the discount, the delivery fee and the exact total. Nothing hidden. */
function InvoicePaper({ quote, customerName, sellerName, refreshing }: Props) {
  const issued = dateFormat.format(new Date(quote.issuedAt));

  return (
    <article
      className={`invoice-paper${refreshing ? " invoice-paper--busy" : ""}`}
      aria-label={`Invoice ${quote.invoiceNumber}`}
      aria-busy={refreshing || undefined}
    >
      <span className="invoice-paper__fold" aria-hidden="true" />

      <dl className="invoice-paper__dates">
        <div>
          <dt>Issued</dt>
          <dd>{issued}</dd>
        </div>
        <div>
          <dt>Due</dt>
          <dd>
            <Clock size={14} aria-hidden="true" /> Now
          </dd>
        </div>
      </dl>

      <table className="invoice-paper__table">
        <thead>
          <tr>
            <th scope="col">Description</th>
            <th scope="col" className="invoice-paper__num">Qty</th>
            <th scope="col" className="invoice-paper__num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {quote.lines.map((line, index) => (
            <tr
              key={`${line.productId}::${line.variantId ?? ""}`}
              className="invoice-paper__row"
              style={{ animationDelay: `${300 + index * 70}ms` }}
            >
              <td>
                <span className="invoice-paper__name">{line.name}</span>
                {line.optionsText && <span className="invoice-paper__meta">{line.optionsText}</span>}
                <span className="invoice-paper__meta">{formatNaira(line.unitPrice)} each</span>
              </td>
              <td className="invoice-paper__num">{line.quantity}</td>
              <td className="invoice-paper__num">{formatNaira(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="invoice-paper__totals">
        <div>
          <dt>Subtotal ({quote.itemCount} {quote.itemCount === 1 ? "item" : "items"})</dt>
          <dd>{formatNaira(quote.subtotal)}</dd>
        </div>
        {quote.discount > 0 && (
          <div className="invoice-paper__discount">
            <dt>Discount{quote.promoCode ? ` (${quote.promoCode})` : ""}</dt>
            <dd>−{formatNaira(quote.discount)}</dd>
          </div>
        )}
        <div>
          <dt>Delivery fee</dt>
          <dd>{formatNaira(quote.delivery)}</dd>
        </div>
        <div className="invoice-paper__total">
          <dt>Total to pay</dt>
          <dd>{formatNaira(quote.total)}</dd>
        </div>
      </dl>

      <div className="invoice-paper__parties">
        <span className="invoice-paper__party">
          <span className="invoice-paper__party-label">From</span>
          {sellerName}
        </span>
        <ArrowRight size={16} aria-hidden="true" />
        <span className="invoice-paper__party">
          <span className="invoice-paper__party-label">For</span>
          {customerName}
        </span>
      </div>
    </article>
  );
}

export default InvoicePaper;
