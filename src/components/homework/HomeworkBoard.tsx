'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiFetch, apiPost } from '@/lib/api';
import { useStore } from '@/store';
import {
  BookOpen,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Plus,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HomeworkItem {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
  class: { id: string; name: string; section: string };
  subject: { id: string; name: string; code: string };
}

interface ClassOption {
  id: string;
  name: string;
  section: string;
}

interface SubjectOption {
  id: string;
  name: string;
  code: string;
}

const subjectColors: Record<string, { bg: string; text: string; border: string }> = {
  MATH: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  SCI: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200' },
  ENG: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  HIN: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
  SST: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
};

export default function HomeworkBoard() {
  const { user } = useStore();
  const [homework, setHomework] = useState<HomeworkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formClassId, setFormClassId] = useState('');
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDueDate, setFormDueDate] = useState('');

  const canCreate = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const fetchHomework = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<HomeworkItem[]>('/api/homework');
      setHomework(data);
    } catch {
      setHomework([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomework();
  }, [fetchHomework]);

  useEffect(() => {
    if (canCreate) {
      apiFetch<ClassOption[]>('/api/classes').then(setClasses).catch(() => {});
    }
  }, [canCreate]);

  useEffect(() => {
    if (formClassId) {
      apiFetch<SubjectOption[]>(`/api/classes/${formClassId}/subjects`).then(setSubjects).catch(() => {});
    } else {
      setSubjects([]);
    }
  }, [formClassId]);

  const handleSubmit = async () => {
    if (!formClassId || !formSubjectId || !formTitle || !formDescription || !formDueDate) return;
    setSubmitting(true);
    try {
      await apiPost('/api/homework', {
        classId: formClassId,
        subjectId: formSubjectId,
        title: formTitle,
        description: formDescription,
        dueDate: formDueDate,
      });
      setDialogOpen(false);
      setFormClassId('');
      setFormSubjectId('');
      setFormTitle('');
      setFormDescription('');
      setFormDueDate('');
      fetchHomework();
    } catch {
      // Error handled silently
    } finally {
      setSubmitting(false);
    }
  };

  const getDueDateStatus = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffMs = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: 'Overdue', color: 'text-red-600 bg-red-50 border-red-200' };
    if (diffDays <= 1) return { label: 'Due Tomorrow', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (diffDays <= 3) return { label: `${diffDays} days left`, color: 'text-orange-600 bg-orange-50 border-orange-200' };
    return { label: `${diffDays} days left`, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
            <BookOpen className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Homework</h1>
            <p className="text-sm text-gray-500">
              {loading ? 'Loading...' : `${homework.length} assignment${homework.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>
        {canCreate && (
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Homework
          </Button>
        )}
      </div>

      {/* Homework List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : homework.length === 0 ? (
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500 font-medium">No homework assigned</p>
            <p className="text-sm text-gray-400 mt-1">Check back later for new assignments</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {homework.map((item, idx) => {
              const isExpanded = expandedId === item.id;
              const status = getDueDateStatus(item.dueDate);
              const colors = subjectColors[item.subject.code] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.04 }}
                >
                  <Card className="border-0 shadow-sm rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                    <button
                      className="w-full text-left p-4"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Subject color indicator */}
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors.bg} shrink-0`}>
                          <BookOpen className={`h-5 w-5 ${colors.text}`} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">{item.title}</h3>
                            <Badge variant="outline" className={`${colors.bg} ${colors.text} border-0 text-[10px] px-1.5 py-0`}>
                              {item.subject.name}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-3 mt-1.5">
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <CalendarClock className="h-3.5 w-3.5" />
                              {new Date(item.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            {/* Show class name for admin/teacher */}
                            {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
                              <span className="text-xs text-gray-400">{item.class.name}-{item.class.section}</span>
                            )}
                          </div>

                          {!isExpanded && (
                            <p className="text-xs text-gray-400 mt-1 line-clamp-1">{item.description}</p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <Badge variant="outline" className={`${status.color} border text-[10px] px-1.5 py-0`}>
                            {status.label === 'Overdue' && <AlertCircle className="h-3 w-3 mr-0.5" />}
                            {status.label !== 'Overdue' && <Clock className="h-3 w-3 mr-0.5" />}
                            {status.label}
                          </Badge>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Expanded Description */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 ml-13">
                            <div className="ml-13 border-t border-gray-100 pt-3">
                              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{item.description}</p>
                              <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                                <CalendarClock className="h-3.5 w-3.5" />
                                <span>Assigned: {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                <span className="text-gray-300">•</span>
                                <span>Due: {new Date(item.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* New Homework Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-900">New Homework</DialogTitle>
            <DialogDescription>Assign homework to a class</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Class</Label>
              <Select value={formClassId} onValueChange={(val) => setFormClassId(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name} - {cls.section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Subject</Label>
              <Select value={formSubjectId} onValueChange={setFormSubjectId} disabled={!formClassId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={formClassId ? 'Select subject' : 'Select class first'} />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Title</Label>
              <Input
                placeholder="e.g. Chapter 5 Practice Problems"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Description</Label>
              <Textarea
                placeholder="Describe the homework assignment..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Due Date</Label>
              <Input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={!formClassId || !formSubjectId || !formTitle || !formDescription || !formDueDate || submitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {submitting ? 'Assigning...' : 'Assign Homework'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
