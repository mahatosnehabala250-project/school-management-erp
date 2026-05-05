'use client';

import { useState } from 'react';
import { apiPost, apiFetch } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface StudentFormProps {
  open: boolean;
  onClose: () => void;
}

interface ClassItem {
  id: string;
  name: string;
  section: string;
}

export default function StudentForm({ open, onClose }: StudentFormProps) {
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'MALE',
    address: '',
    bloodGroup: '',
    classId: '',
    parentName: '',
    parentPhone: '',
    parentOccupation: '',
  });

  const fetchClasses = async () => {
    try {
      const data = await apiFetch<ClassItem[]>('/api/classes');
      setClasses(data);
    } catch {
      setClasses([
        { id: 'c1', name: 'Class 10', section: 'A' },
        { id: 'c2', name: 'Class 9', section: 'B' },
        { id: 'c3', name: 'Class 8', section: 'A' },
      ]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.classId) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      await apiPost('/api/students', form);
      toast.success('Student added successfully!');
      onClose();
      setForm({
        name: '', email: '', phone: '', dateOfBirth: '', gender: 'MALE',
        address: '', bloodGroup: '', classId: '', parentName: '', parentPhone: '', parentOccupation: '',
      });
    } catch (err: any) {
      toast.error(err.message || 'Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900">Add New Student</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Student Details */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Student Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Full Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Student full name"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="student@school.com"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="Phone number"
                />
              </div>
              <div className="space-y-1">
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => updateField('dateOfBirth', e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Gender</Label>
                <Select value={form.gender} onValueChange={(v) => updateField('gender', v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Blood Group</Label>
                <Select value={form.bloodGroup} onValueChange={(v) => updateField('bloodGroup', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label>Address</Label>
                <Input
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Home address"
                />
              </div>
              <div className="space-y-1">
                <Label>Class *</Label>
                <Select
                  value={form.classId}
                  onValueChange={(v) => updateField('classId', v)}
                  onOpenChange={(o) => o && classes.length === 0 && fetchClasses()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}-{c.section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Parent Details */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Parent/Guardian Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Parent Name</Label>
                <Input
                  value={form.parentName}
                  onChange={(e) => updateField('parentName', e.target.value)}
                  placeholder="Parent name"
                />
              </div>
              <div className="space-y-1">
                <Label>Parent Phone</Label>
                <Input
                  value={form.parentPhone}
                  onChange={(e) => updateField('parentPhone', e.target.value)}
                  placeholder="Parent phone"
                />
              </div>
              <div className="space-y-1">
                <Label>Occupation</Label>
                <Input
                  value={form.parentOccupation}
                  onChange={(e) => updateField('parentOccupation', e.target.value)}
                  placeholder="Occupation"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Add Student
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
