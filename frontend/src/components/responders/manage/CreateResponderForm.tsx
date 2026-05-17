import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Input, Select } from '../../ui/Input';
import type { ResponderRequest } from '../../../types';
import { ResponderType } from '../../../types';
import toast from 'react-hot-toast';

interface CreateResponderFormProps {
  onCreate: (data: ResponderRequest) => Promise<unknown>;
}

export function CreateResponderForm({ onCreate }: CreateResponderFormProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ResponderRequest>({
    name: '',
    type: ResponderType.RESCUE_TEAM,
    contactNumber: '',
    capacityLimit: 5,
  });

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.contactNumber.trim()) {
      toast.error('Name and contact are required');
      return;
    }
    setSaving(true);
    try {
      await onCreate(form);
      toast.success('Responder unit created');
      setForm({
        name: '',
        type: ResponderType.RESCUE_TEAM,
        contactNumber: '',
        capacityLimit: 5,
      });
      setOpen(false);
    } catch {
      toast.error('Failed to create responder');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        leftIcon={<Plus className="w-4 h-4" />}
        onClick={() => setOpen(true)}
      >
        Add responder unit
      </Button>
    );
  }

  return (
    <div className="p-3 rounded-lg border border-gray-700 bg-gray-900/60 space-y-2">
      <p className="text-xs font-semibold text-gray-400 uppercase">New unit</p>
      <Input
        placeholder="Unit name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <Input
        placeholder="Contact number"
        value={form.contactNumber}
        onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
      />
      <Select
        options={Object.values(ResponderType).map((t) => ({
          value: t,
          label: t.replace(/_/g, ' '),
        }))}
        value={form.type}
        onChange={(e) => setForm({ ...form, type: e.target.value as ResponderType })}
      />
      <Input
        type="number"
        placeholder="Capacity"
        value={String(form.capacityLimit ?? 5)}
        onChange={(e) =>
          setForm({ ...form, capacityLimit: Number(e.target.value) || 5 })
        }
      />
      <div className="flex gap-2">
        <Button size="sm" className="flex-1" disabled={saving} onClick={handleSubmit}>
          {saving ? 'Saving...' : 'Create'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
