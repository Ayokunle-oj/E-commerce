import { Link } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { CARE_PHONE, WHATSAPP_NUMBER } from "./supportConfig";
import "./contactOptions.css";

export default function ContactOptions() {
  return (
    <section className="contact_box">
      <h2>Still need help?</h2>
      <Link className="contact_btn contact_btn--main" to="/help/chat">
        <MessageCircle size={20} aria-hidden /> Chat with us
      </Link>
      {CARE_PHONE ? (
        <a className="contact_btn" href={`tel:${CARE_PHONE}`}><Phone size={20} aria-hidden /> Call customer care</a>
      ) : (
        <button className="contact_btn" disabled><Phone size={20} aria-hidden /> Call line coming soon</button>
      )}
      {WHATSAPP_NUMBER && (
        <a className="contact_btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
          Message us on WhatsApp
        </a>
      )}
    </section>
  );
}
