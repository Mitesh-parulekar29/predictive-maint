import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { FormField } from '../common/FormField';
import { SelectField } from '../common/SelectField';
import { ErrorBanner } from '../common/ErrorBanner';
import { MACHINE_TYPES, typeLabel } from '../../utils/predictionFields';
import { createMachine, updateMachine } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';

const EMPTY = { machine_id: '', name: '', machine_type: '' };

export const AddMachineDialog = ({ open, onClose, onCreated, machine = null }) => {
  const editing = Boolean(machine);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setForm(machine ? { machine_id: machine.machine_id, name: machine.name || '', machine_type: machine.machine_type || '' } : EMPTY);
  }, [open, machine]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setErrors({});
    setError('');
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.machine_id.trim()) errs.machine_id = 'Machine ID is required.';
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.machine_type) errs.machine_type = 'Choose a machine type.';
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const payload = { name: form.name.trim(), machine_type: form.machine_type };
      const saved = editing
        ? await updateMachine(machine.machine_id, payload)
        : await createMachine({ ...payload, machine_id: form.machine_id.trim() });
      onCreated(saved);
      close();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setError(getErrorMessage(err, editing ? 'Could not save the machine.' : 'Could not add the machine.'));
    } finally {
      setLoading(false);
    }
  };

  const typeOptions = [{ value: '', label: 'Select a type', disabled: true }, ...MACHINE_TYPES.map((t) => ({ value: t, label: typeLabel(t) }))];

  return (
    <Modal
      open={open}
      onClose={close}
      title={editing ? 'Edit machine' : 'Add machine'}
      description={editing ? 'Rename the machine or correct its type.' : 'Register a machine so its checks show by name.'}
      testId="add-machine-dialog"
      footer={
        <>
          <Button variant="secondary" onClick={close} data-testid="add-machine-cancel-btn">Cancel</Button>
          <Button type="submit" form="add-machine-form" loading={loading} data-testid="add-machine-submit-btn">{editing ? 'Save machine' : 'Add machine'}</Button>
        </>
      }
    >
      <form id="add-machine-form" onSubmit={submit} noValidate className="space-y-4">
        {error && <ErrorBanner message={error} testId="add-machine-error" />}
        <FormField id="machine_id" label="Machine ID" placeholder="e.g. M-104" className="[&_input]:font-mono" value={form.machine_id} onChange={set('machine_id')} error={errors.machine_id} readOnly={editing} disabled={editing} helper={editing ? 'The ID links this machine to its saved checks and cannot be changed here.' : undefined} />
        <FormField id="name" label="Machine name" placeholder="e.g. Line 1 Mixer" value={form.name} onChange={set('name')} error={errors.name} />
        <SelectField id="machine_type" label="Machine type" options={typeOptions} value={form.machine_type} onChange={set('machine_type')} error={errors.machine_type} />
      </form>
    </Modal>
  );
};

export default AddMachineDialog;
