import PageHeader from "../profile/PageHeader";
import CookiePreferences from "../../Components/settings/cookiePreferences/CookiePreferences";
import SettingsList from "../../Components/settings/settingsList/SettingsList";
import "./settings.css";

export default function Privacy() {
  return (
    <>
      <PageHeader title="Privacy" backTo="/account/settings" />
      <div className="settingsPage">
        <CookiePreferences />
        <SettingsList title="Your data" rows={[
          { label: "Ask to see or delete your data", to: "/help/chat" },
          { label: "Privacy policy" },
        ]} />
      </div>
    </>
  );
}
