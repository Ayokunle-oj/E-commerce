import { useId } from "react";
import type { CodeChannel } from "../../auth/codeService";
import "./channelChoice.css";

interface ChannelChoiceProps {
  value: CodeChannel;
  onChange: (value: CodeChannel) => void;
  /** Phone is only offered once a usable number was typed. */
  smsEnabled: boolean;
}

// "Send my code to: Email / Phone". Plain radio buttons, so it works with a keyboard and screen reader.
export default function ChannelChoice({ value, onChange, smsEnabled }: ChannelChoiceProps) {
  const name = useId();
  const options: { id: CodeChannel; label: string; enabled: boolean }[] = [
    { id: "email", label: "Email", enabled: true },
    { id: "sms", label: "Phone (text message)", enabled: smsEnabled },
  ];
  return (
    <fieldset className="channel">
      <legend className="channel__legend">Send my verification code to</legend>
      <div className="channel__row">
        {options.map((o) => (
          <label className="channel__option" key={o.id}>
            <input
              className="channel__input"
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              disabled={!o.enabled}
              onChange={() => onChange(o.id)}
            />
            <span className="channel__text">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
