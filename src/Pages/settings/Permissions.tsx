import PageHeader from "../profile/PageHeader";
import InfoList from "../../Components/settings/infoList/InfoList";
import "./settings.css";

export default function Permissions() {
  return (
    <>
      <PageHeader title="Permissions" backTo="/account/settings" />
      <div className="settingsPage">
        <InfoList title="Only with your permission" items={[
          { title: "Camera", text: "Used when you scan a delivery QR code. Your browser asks you first." },
          { title: "Photos", text: "We only get the pictures you pick yourself, for example for your profile or a review." },
        ]} />
        <InfoList title="What we don't access" items={[
          { title: "Microphone, contacts and Bluetooth", text: "Quikit does not ask for these." },
          { title: "Your location", text: "Quikit does not ask for your location as a shopper." },
          { title: "Clipboard", text: "Copy buttons put text on your clipboard. We never read what is on it." },
        ]} />
        <InfoList title="Other services" items={[
          { title: "Delivery map", text: "Map pictures come from OpenStreetMap, which receives your IP address when a map loads." },
        ]} />
      </div>
    </>
  );
}
