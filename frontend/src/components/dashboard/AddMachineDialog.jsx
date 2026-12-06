import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { FormField } from '../common/FormField';
import { SelectField } from '../common/SelectField';
import { ErrorBanner } from '../common/ErrorBanner';
import { MACHINE_TYPES, typeLabel } from '../../utils/predictionFields';
import { createMachine } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';

const EMPTY = { machine_id: '', name: '', machine_type: '' };

export const AddMachineDialog = ({ open, onClose, onCreated }) => {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setForm(EMPTY);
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
      const machine = await createMachine({ machine_id: form.machine_id.trim(), name: form.name.trim(), machine_type: form.machine_type });
      onCreated(machine);
      close();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setError(getErrorMessage(err, 'Could not add the machine.'));
    } finally {
      setLoading(false);
    }
  };

  const typeOptions = [{ value: '', label: 'Select a type', disabled: true }, ...MACHINE_TYPES.map((t) => ({ value: t, label: typeLabel(t) }))];

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add machine"
      description="Register a machine so its screenings show by name."
      testId="add-machine-dialog"
      footer={
        <>
          <Button variant="secondary" onClick={close} data-testid="add-machine-cancel-btn">Cancel</Button>
          <Button type="submit" form="add-machine-form" loading={loading} data-testid="add-machine-submit-btn">Add machine</Button>
        </>
      }
    >
      <form id="add-machine-form" onSubmit={submit} noValidate className="space-y-4">
        {error && <ErrorBanner message={error} testId="add-machine-error" />}
        <FormField id="machine_id" label="Machine ID" placeholder="e.g. M-104" className="[&_input]:font-mono" value={form.machine_id} onChange={set('machine_id')} error={errors.machine_id} />
        <FormField id="name" label="Machine name" placeholder="e.g. Line 1 Mixer" value={form.name} onChange={set('name')} error={errors.name} />
        <SelectField id="machine_type" label="Machine type" options={typeOptions} value={form.machine_type} onChange={set('machine_type')} error={errors.machine_type} />
      </form>
    </Modal>
  );
};

export default AddMachineDialog;
