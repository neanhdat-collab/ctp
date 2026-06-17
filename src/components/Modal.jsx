import './Modal.css';

export default function Modal({ title, children, onClose }) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-box">
        <div className="modal-header">
          <h3>{title}</h3>
          {onClose && (
            <button className="modal-close" onClick={onClose} aria-label="Đóng">✕</button>
          )}
        </div>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
}
