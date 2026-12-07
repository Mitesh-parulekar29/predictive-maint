import { useState } from 'react';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { deleteMachine } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';

export const useMachineDelete = (onDeleted) => {
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      await deleteMachine(target.machine_id);
      const deleted = target;
      setTarget(null);
      onDeleted(deleted);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete the machine.'));
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const dialog = (
    <ConfirmDialog
      open={Boolean(target)}
      title={`Delete ${target?.name || 'machine'}?`}
      message="The machine is removed from your list. Checks already saved for this ID stay in the check log."
      confirmLabel="Delete machine"
      danger
      loading={busy}
      onConfirm={confirm}
      onCancel={() => setTarget(null)}
    />
  );

  return { askDelete: setTarget, deleteError: error, deleteDialog: dialog };
};

export default useMachineDelete;
