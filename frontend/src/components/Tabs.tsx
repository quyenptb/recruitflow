export function Tabs({ tabs, active, onChange }: { tabs: { key: string; label: string }[]; active: string; onChange: (key: string) => void }) {
  return <div className="rf-tabs">{tabs.map((tab) => <button key={tab.key} className={`rf-tab ${active === tab.key ? 'active' : ''}`} onClick={() => onChange(tab.key)} type="button">{tab.label}</button>)}</div>;
}
