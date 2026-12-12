export function TextInput({ label, value, onChange, testId, error }: { label: string; value: string; onChange: (v: string) => void; testId?: string; error?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input data-testid={testId} value={value} onChange={(e) => onChange(e.target.value)} />
      {error && (
        <small data-testid={testId ? `err-${testId.replace(/^(ship|edit)-/, '')}` : undefined} className="error">
          {error}
        </small>
      )}
    </label>
  );
}
