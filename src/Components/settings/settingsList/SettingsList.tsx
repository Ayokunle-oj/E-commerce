import { Link } from "react-router-dom";
import "./settingsList.css";

/** A row with neither `to` nor `onClick` shows as "Coming soon". */
export interface SettingsRow { label: string; to?: string; onClick?: () => void }

export default function SettingsList({ title, rows }: { title: string; rows: SettingsRow[] }) {
  return (
    <section className="settingsList">
      <h2>{title}</h2>
      {rows.map(({ label, to, onClick }) =>
        to ? <Link key={label} to={to}>{label}</Link>
        : onClick ? <button key={label} type="button" onClick={onClick}>{label}</button>
        : <p key={label}>{label}<small>Coming soon</small></p>
      )}
    </section>
  );
}
