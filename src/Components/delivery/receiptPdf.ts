import type { jsPDF } from "jspdf";
import { BRAND_NAME } from "../../data/brand";
import { lineTotal, subtotalOf, totalOf } from "../../data/deliveryStages";
import { RETURN_WINDOW_DAYS } from "../../data/policyConfig";
import type { TrackedOrder } from "../../types/delivery";
import { formatDateTime } from "./formatTime";

// The PDF's built-in font has no naira sign, so amounts are written as "NGN 18,500".
const money = (n: number) => `NGN ${n.toLocaleString("en-NG")}`;

const PAGE_W = 90; // mm, a narrow receipt
const M = 8;
const INNER = PAGE_W - M * 2;

/** Builds the receipt as a PDF and saves it. The PDF library is only downloaded when this runs. */
export async function downloadReceiptPdf(order: TrackedOrder, paidAt: string) {
  const [{ jsPDF }, { default: JsBarcode }] = await Promise.all([
    import("jspdf"),
    import("jsbarcode"),
  ]);

  const canvas = document.createElement("canvas");
  JsBarcode(canvas, order.id, {
    format: "CODE128",
    displayValue: true,
    width: 3,
    height: 80,
    margin: 0,
    fontSize: 22,
  });

  const draw = (doc: jsPDF): number => {
    let y = M + 4;
    const line = (text: string, size = 9, bold = false, gap = 4.5) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      for (const part of doc.splitTextToSize(text, INNER) as string[]) {
        doc.text(part, M, y);
        y += gap;
      }
    };
    const row = (left: string, right: string, bold = false) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(9);
      const leftLines = doc.splitTextToSize(left, INNER - 26) as string[];
      doc.text(leftLines, M, y);
      doc.text(right, PAGE_W - M, y, { align: "right" });
      y += leftLines.length * 4.5;
    };
    const rule = () => {
      doc.setDrawColor(190);
      doc.line(M, y - 2, PAGE_W - M, y - 2);
      y += 3;
    };

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(BRAND_NAME, PAGE_W / 2, y, { align: "center" });
    y += 6;
    doc.setFontSize(10);
    doc.text("Receipt", PAGE_W / 2, y, { align: "center" });
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Thank you! Your order has been confirmed.", PAGE_W / 2, y, {
      align: "center",
    });
    y += 6;
    rule();

    line(`Order ID: ${order.id}`, 9, true);
    line(`Tracking ID: ${order.trackingId}`);
    line(`Date and time: ${formatDateTime(paidAt)}`);
    y += 1;
    rule();

    line("Order summary", 10, true, 5.5);
    for (const item of order.items) {
      row(
        `${item.quantity} x ${item.name} (${item.brand})`,
        money(lineTotal(item)),
      );
    }
    y += 1;
    rule();
    row("Subtotal", money(subtotalOf(order)));
    if (order.discount > 0) {
      row(
        `Discount${order.discountLabel ? ` (${order.discountLabel})` : ""}`,
        `-${money(order.discount)}`,
      );
    }
    row(
      "Shipping fee",
      order.shippingFee === 0 ? "Free" : money(order.shippingFee),
    );
    row("Total", money(totalOf(order)), true);
    y += 1;
    rule();

    line("Shipping address", 10, true, 5.5);
    line(order.address.fullName);
    order.address.lines.forEach((l) => line(l));
    line(order.address.phone);
    y += 1;
    rule();

    line("Payment method", 10, true, 5.5);
    line(
      order.payment.last4
        ? `${order.payment.brand} ending ${order.payment.last4}`
        : order.payment.brand,
    );
    y += 2;

    const barW = 56;
    const barH = (barW * canvas.height) / canvas.width;
    doc.addImage(
      canvas.toDataURL("image/png"),
      "PNG",
      (PAGE_W - barW) / 2,
      y,
      barW,
      barH,
    );
    y += barH + 5;

    doc.setTextColor(110);
    line(
      `${BRAND_NAME} never sees or stores your full card number. Never share your card PIN, bank OTP or delivery code with anyone.`,
      7,
      false,
      3.5,
    );
    line(
      `Returns can be requested within ${RETURN_WINDOW_DAYS} days of delivery. See our Return and Refund Policy.`,
      7,
      false,
      3.5,
    );
    doc.setTextColor(0);
    return y;
  };

  // Draw once on a tall scratch page just to measure, then again on a page cut to fit.
  const height = draw(new jsPDF({ unit: "mm", format: [PAGE_W, 600] })) + M;
  const doc = new jsPDF({
    unit: "mm",
    format: [PAGE_W, Math.max(height, 120)],
  });
  draw(doc);
  doc.save(`${BRAND_NAME.replace(/\s+/g, "-")}-receipt-${order.id}.pdf`);
}
