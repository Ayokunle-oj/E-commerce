import PageHeader from "../profile/PageHeader";
import InfoList from "../../Components/settings/infoList/InfoList";
import SettingsList from "../../Components/settings/settingsList/SettingsList";
import "./settings.css";

export default function Safety() {
  return (
    <>
      <PageHeader title="Safety centre" backTo="/account/settings" />
      <div className="settingsPage">
        <InfoList title="Stay safe from scammers" items={[
          { title: "Recognise scam calls", text: "Never tell a caller your password, one-time code, card PIN or CVV, even if they say they are from Quikit." },
          { title: "Recognise scam messages", text: "Be careful with messages that rush you, promise a prize or ask for an extra delivery fee. Open the app yourself instead of tapping their link." },
          { title: "Pay safely", text: "Pay only inside Quikit. Don't send money to a personal account someone gives you in a chat or call." },
        ]} />
        <SettingsList title="Report something suspicious" rows={[
          { label: "Report a call, email or text", to: "/help/chat" },
          { label: "Report a fake website or app", to: "/help/chat" },
          { label: "Report a fake promotion or job offer", to: "/help/chat" },
        ]} />
      </div>
    </>
  );
}
