import type { DeliveryAddress } from "../../types/delivery";
import "./addressBlock.css";

function AddressBlock({ address }: { address: DeliveryAddress }) {
  return (
    <address className="address-block">
      <strong>{address.fullName}</strong>
      {address.lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
      <span>{address.phone}</span>
    </address>
  );
}

export default AddressBlock;
