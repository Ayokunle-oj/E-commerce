import PageHeader from "../profile/PageHeader";
import SettingsList from "../../Components/settings/settingsList/SettingsList";
import "./settings.css";

export default function Security() {
  return (
    <>
      <PageHeader title="Account security" backTo="/account/settings" />
      <div className="settingsPage">
        <SettingsList title="Sign-in details" rows={[
          { label: "Email and phone number", to: "/account/profile" },
          { label: "Change password" },
          { label: "Two-step verification" },
          { label: "Link Google account" },
          { label: "Sign-in activity" },
          { label: "Delete account" },
        ]} />
      </div>
    </>
  );
}
