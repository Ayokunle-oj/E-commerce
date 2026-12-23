import "./CategoryTabs.css";

interface Props {
  tabs: string[];
  active: string;
  onChange: (tab: string) => void;
}

function CategoryTabs({ tabs, active, onChange }: Props) {
  return (
    <div className="category-tabs" role="group" aria-label="Filter products by category">
      {tabs.map((tab) => (
        <button key={tab} type="button" aria-pressed={tab === active} onClick={() => onChange(tab)}>
          {tab}
        </button>
      ))}
    </div>
  );
}
export default CategoryTabs;
