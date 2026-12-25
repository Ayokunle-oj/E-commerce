import { useEffect, useRef, useState, type FormEvent } from "react";
import { useGoBack } from "../../hooks/useGoBack";
import { Link } from "react-router-dom";
import { ArrowLeft, Phone, SendHorizontal } from "lucide-react";
import { useAuth } from "../../auth/authContext";
import { loadChat, makeMessage, saveChat, type Message } from "./chatService";
import { CARE_PHONE } from "./supportConfig";
import "./supportChat.css";

const QUICK = [
  "Where is my order?",
  "I want to return an item",
  "I have a payment problem",
];
const AUTO =
  "Demo reply: live chat is not connected yet, so nobody has received this message.";

function BackToHelp() {
  const goBack = useGoBack("/help");
  return (
    <Link to="/help" aria-label="Back to help" onClick={goBack}>
      <ArrowLeft />
    </Link>
  );
}

function Thread({ owner }: { owner: string }) {
  const [list, setList] = useState<Message[]>(() => loadChat(owner));
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveChat(owner, list);
    end.current?.scrollIntoView({ block: "nearest" });
  }, [list, owner]);

  const send = (value: string) => {
    const clean = value.trim().slice(0, 500);
    if (!clean) return;
    setList((old) => [
      ...old,
      makeMessage("me", clean),
      makeMessage("care", AUTO),
    ]);
    setText("");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  return (
    <div className="chat">
      <header className="chat_top">
        <BackToHelp />
        <h1>Customer care</h1>
        {CARE_PHONE && (
          <a href={`tel:${CARE_PHONE}`} aria-label="Call customer care">
            <Phone />
          </a>
        )}
      </header>
      <div className="chat_body" role="log">
        <p className="chat_note">Never send your card PIN, password or OTP.</p>
        {list.map((m) => (
          <p key={m.id} className={`chat_msg chat_msg--${m.from}`}>
            {m.text}
            <time>
              {new Date(m.at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </p>
        ))}
        <div ref={end} />
      </div>
      {!list.length && (
        <div className="chat_quick">
          {QUICK.map((q) => (
            <button key={q} onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      <form className="chat_form" onSubmit={submit}>
        <input
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          aria-label="Message"
        />
        <button type="submit" aria-label="Send" disabled={!text.trim()}>
          <SendHorizontal size={20} />
        </button>
      </form>
    </div>
  );
}

export default function SupportChat() {
  const { user } = useAuth();
  const owner = String(user?.id ?? "guest");
  // The key gives each account its own thread
  return <Thread key={owner} owner={owner} />;
}
