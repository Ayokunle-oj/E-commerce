import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useGoBack } from "../../hooks/useGoBack";
import { useAuth } from "../../auth/authContext";
import "./helpBack.css";

export default function HelpBack() {
  const { user } = useAuth();
  const home = user ? "/account" : "/";
  const goBack = useGoBack(home);
  return (
    <Link className="help_back" to={home} aria-label="Go back" onClick={goBack}>
      <ArrowLeft size={20} aria-hidden="true" />
    </Link>
  );
}
