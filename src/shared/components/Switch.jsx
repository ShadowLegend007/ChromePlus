export function Switch({
  id,
  checked,
  onChange,
  small = false,
  title,
  ariaLabel,
  as = 'label'
}) {
  const Tag = as;
  const className = small ? 'switch switch-sm' : 'switch';

  return (
    <Tag className={className} title={title}>
      <input
        type="checkbox"
        id={id}
        checked={Boolean(checked)}
        onChange={(event) => onChange?.(event.target.checked)}
        aria-label={ariaLabel}
      />
      <span className="switch-track" />
    </Tag>
  );
}
