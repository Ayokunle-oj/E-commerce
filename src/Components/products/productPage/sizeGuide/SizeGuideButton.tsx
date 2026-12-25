import { useState } from "react";
import { Ruler } from "lucide-react";
import ModalDialog from "../../../Ui/ModalDialog";
import { sizeGuides } from "../../../../data/sizeGuides";
import SizeGuideTab from "./SizeGuideTab";
import SizeRecommend from "./SizeRecommend";
import "./sizeGuideButton.css";

const TABS = ["Size guide", "Size recommendation"];

function SizeGuideButton({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState(0);
  const guide = sizeGuides[productId];
  if (!guide) return null;
  // No measurements to enter (a desk, say): no recommendation tab
  const tabs = guide.fit ? TABS : TABS.slice(0, 1);

  return (
    <>
      <button type="button" className="size-guide-open" onClick={() => { setTab(0); setOpen(true); }}>
        <Ruler size={16} aria-hidden="true" />
        Size guide
      </button>
      <ModalDialog open={open} onClose={() => setOpen(false)} title="Sizing" fullOnMobile>
        <div className="size-guide-tabs">
          {tabs.map((name, i) => (
            <button type="button" key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {name}
            </button>
          ))}
        </div>
        {tab === 0 ? <SizeGuideTab guide={guide} /> : <SizeRecommend guide={guide} />}
      </ModalDialog>
    </>
  );
}

export default SizeGuideButton;
