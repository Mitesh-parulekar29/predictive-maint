import { Modal } from './Modal';
import { Button } from './Button';

export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Confirm', danger = false, loading = false, onConfirm, onCancel }) => (
  <Modal
    open={open}
    onClose={onCancel}
    title={title}
    size="sm"
    testId="confirm-dialog"
    footer={
      <>
        <Button variant="secondary" onClick={onCancel} data-testid="confirm-dialog-cancel-btn">
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm} data-testid="confirm-dialog-confirm-btn">
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-sm leading-relaxed text-ink-soft">{message}</p>
  </Modal>
);

export default ConfirmDialog;
