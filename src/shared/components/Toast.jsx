export function Toast({ id, message, visible }) {
  return (
    <div
      className={`toast${visible ? ' is-visible' : ''}`}
      id={id}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
