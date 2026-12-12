export function Tabs({ tabs, active, onChange, testId }: { tabs: string[]; active: string; onChange: (tab: string) => void; testId?: string }) {
  return (
    <nav data-testid={testId} className="tabs">
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          data-testid={`${testId ?? 'tab'}-${t}`}
          aria-pressed={t === active}
          className={t === active ? 'tab tab-active' : 'tab'}
          onClick={() => onChange(t)}
        >
          {t}
        </button>
      ))}
    </nav>
  );
}
