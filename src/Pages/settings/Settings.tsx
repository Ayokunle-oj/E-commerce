import { useState } from "react";
import PageHeader from "../profile/PageHeader";
import SignOutButton from "../profile/SignOutButton";
import ThemeToggle from "../../Components/themes/ThemeToggle";
import SpecialDates from "../../Components/settings/specialDates/SpecialDates";
import SettingsList from "../../Components/settings/settingsList/SettingsList";
import { useAuth } from "../../auth/authContext";
import "./settings.css";

export default function Settings() {
  const { user } = useAuth();
  const [note, setNote] = useState("");

  async function share() {
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ title: "Quikit", url });
      else { await navigator.clipboard.writeText(url); setNote("Link copied"); }
    } catch { /* share sheet closed */ }
  }

  if (!user) return null;

  return (
    <>
      <PageHeader title="Settings" />
      <div className="settingsPage">
        <ThemeToggle />
        <SettingsList title="Account" rows={[
          { label: "Account security", to: "/account/settings/security" },
          { label: "Privacy and cookies", to: "/account/settings/privacy" },
          { label: "Permissions", to: "/account/settings/permissions" },
          { label: "Safety centre", to: "/account/settings/safety" },
          { label: "Delivery addresses", to: "/account/addresses" },
          { label: "Payment methods" },
          { label: "Notifications" },
        ]} />
        <SpecialDates userId={user.id} />
        <SettingsList title="Help and legal" rows={[
          { label: "Help centre", to: "/help" },
          { label: "Terms of use" },
          { label: "Return and refund policy", to: "/refund-policy" },
          { label: "Share Quikit", onClick: share },
        ]} />
        <p role="status">{note}</p>
        <SignOutButton />
      </div>
    </>
  );
}
