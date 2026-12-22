import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import "./helpBack.css";

export default function HelpBack() {
  const { user } = useAuth();
  return (
    <Link className="help_back" to={user ? "/account" : "/"} aria-label={user ? "Back to account" : "Back to home"}>
      <ArrowLeft size={20} aria-hidden="true" />
    </Link>
  );
}
