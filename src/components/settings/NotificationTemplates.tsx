'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { apiFetch, apiPut, apiDelete } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Plus,
  Search,
  Mail,
  MessageSquare,
  Bell,
  Smartphone,
  FileText,
  Loader2,
  Pencil,
  Zap,
  BellRing,
  IndianRupee,
  ClipboardCheck,
  Bus,
  Copy,
  Trash2,
  Eye,
  Power,
  PowerOff,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Template {
  id: string;
  name: string;
  type: string;
  subject: string | null;
  body: string;
  variables: string;
  isActive: boolean;
  category: string;
  createdAt: string;
  updatedAt: string;
}

const typeIcons: Record<string, React.ElementType> = {
  SMS: Smartphone,
  EMAIL: Mail,
  PUSH: Bell,
  IN_APP: MessageSquare,
};

const typeColors: Record<string, string> = {
  SMS: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  EMAIL: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
  PUSH: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  IN_APP: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
};

const categoryColors: Record<string, string> = {
  FEE: 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  ATTENDANCE: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  EXAM: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
  GENERAL: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  TRANSPORT: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300',
};

const categoryConfig = [
  { key: 'ALL', label: 'All', icon: Bell },
  { key: 'FEE', label: 'Fee', icon: IndianRupee },
  { key: 'ATTENDANCE', label: 'Attendance', icon: ClipboardCheck },
  { key: 'EXAM', label: 'Exam', icon: FileText },
  { key: 'TRANSPORT', label: 'Transport', icon: Bus },
  { key: 'GENERAL', label: 'General', icon: Bell },
];

const typeConfig = [
  { key: 'ALL', label: 'All', icon: Bell },
  { key: 'SMS', label: 'SMS', icon: MessageSquare },
  { key: 'EMAIL', label: 'Email', icon: Mail },
  { key: 'IN_APP', label: 'In-App', icon: Smartphone },
  { key: 'PUSH', label: 'Push', icon: Bell },
];

const categoryOptions = ['FEE', 'ATTENDANCE', 'EXAM', 'GENERAL', 'TRANSPORT'];
const typeOptions = ['SMS', 'EMAIL', 'PUSH', 'IN_APP'];

const suggestedVariablesByCategory: Record<string, string[]> = {
  FEE: ['studentName', 'parentName', 'amount', 'dueDate', 'feeType', 'classSection', 'receiptNo'],
  ATTENDANCE: ['studentName', 'parentName', 'date', 'status', 'classSection', 'totalPresent', 'totalDays'],
  EXAM: ['studentName', 'parentName', 'examName', 'subject', 'date', 'totalMarks', 'obtainedMarks', 'grade', 'classSection'],
  TRANSPORT: ['studentName', 'parentName', 'routeName', 'busNumber', 'driverName', 'driverPhone', 'pickupPoint', 'dropPoint'],
  GENERAL: ['studentName', 'parentName', 'schoolName', 'date', 'classSection', 'teacherName'],
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

function extractVariables(body: string): string[] {
  const matches = body.match(/\{\{(\w+)\}\}/g) || [];
  return [...new Set(matches.map((v) => v.replace(/[{}]/g, '')))];
}

function highlightVariables(text: string): React.ReactNode[] {
  const parts = text.split(/(\{\{\w+\}\})/g);
  return parts.map((part, i) => {
    if (/^\{\{\w+\}\}$/.test(part)) {
      const varName = part.replace(/[{}]/g, '');
      return (
        <span
          key={i}
          className="inline-block rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
        >
          {varName}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function NotificationTemplates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeType, setActiveType] = useState('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Template | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formCategory, setFormCategory] = useState('GENERAL');
  const [formIsActive, setFormIsActive] = useState(true);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  }, []);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeType !== 'ALL') params.set('type', activeType);
      if (activeCategory !== 'ALL') params.set('category', activeCategory);
      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiFetch<Template[]>(`/api/notification-templates${query}`);
      setTemplates(data);
    } catch (err) {
      console.error('Failed to fetch templates:', err);
    } finally {
      setLoading(false);
    }
  }, [activeType, activeCategory]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const filteredTemplates = useMemo(() => {
    let filtered = templates;
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.body.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [templates, search]);

  const resetForm = useCallback(() => {
    setEditingTemplate(null);
    setFormName('');
    setFormType('');
    setFormSubject('');
    setFormBody('');
    setFormCategory('GENERAL');
    setFormIsActive(true);
  }, []);

  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (template: Template) => {
    setEditingTemplate(template);
    setFormName(template.name);
    setFormType(template.type);
    setFormSubject(template.subject || '');
    setFormBody(template.body);
    setFormCategory(template.category);
    setFormIsActive(template.isActive);
    setDialogOpen(true);
  };

  const openPreview = (template: Template) => {
    setPreviewTemplate(template);
    setPreviewOpen(true);
  };

  const handleSave = async () => {
    if (!formName || !formType || !formBody) return;

    setSaving(true);
    try {
      const parsedVars = extractVariables(formBody);
      const payload = {
        name: formName,
        type: formType,
        subject: formType === 'EMAIL' ? formSubject : undefined,
        body: formBody,
        variables: parsedVars,
        category: formCategory,
        isActive: formIsActive,
      };

      if (editingTemplate) {
        await apiPut<Template>('/api/notification-templates', { id: editingTemplate.id, ...payload });
        showToast('Template updated successfully');
      } else {
        await apiFetch<Template>('/api/notification-templates', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Template created successfully');
      }

      setDialogOpen(false);
      fetchTemplates();
    } catch (err) {
      console.error('Failed to save template:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (template: Template) => {
    try {
      await apiPut<Template>('/api/notification-templates', {
        id: template.id,
        isActive: !template.isActive,
      });
      showToast(template.isActive ? 'Template deactivated' : 'Template activated');
      fetchTemplates();
    } catch (err) {
      console.error('Failed to toggle template:', err);
    }
  };

  const handleCopy = async (template: Template) => {
    try {
      const parsedVars = extractVariables(template.body);
      await apiFetch<Template>('/api/notification-templates', {
        method: 'POST',
        body: JSON.stringify({
          name: `${template.name} (Copy)`,
          type: template.type,
          subject: template.subject,
          body: template.body,
          variables: parsedVars,
          category: template.category,
          isActive: false,
        }),
      });
      showToast('Template copied');
      fetchTemplates();
    } catch (err) {
      console.error('Failed to copy template:', err);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiDelete('/api/notification-templates', {
        body: JSON.stringify({ id: deleteTarget.id }),
      });
      showToast('Template deleted');
      setDeleteOpen(false);
      setDeleteTarget(null);
      fetchTemplates();
    } catch (err) {
      console.error('Failed to delete template:', err);
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = (template: Template) => {
    setDeleteTarget(template);
    setDeleteOpen(true);
  };

  const formVariables = useMemo(() => extractVariables(formBody), [formBody]);

  const suggestedVars = useMemo(() => {
    const cat = formCategory || 'GENERAL';
    return suggestedVariablesByCategory[cat] || [];
  }, [formCategory]);

  const insertVariable = (varName: string) => {
    setFormBody((prev) => {
      const varTag = `{{${varName}}}`;
      if (prev.includes(varTag)) return prev;
      return prev ? `${prev} ${varTag}` : varTag;
    });
  };

  const stats = useMemo(() => {
    const total = templates.length;
    const active = templates.filter((t) => t.isActive).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [templates]);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="space-y-5">
        {/* Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className="fixed top-20 left-1/2 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-500/25"
            >
              <CheckCircle2 className="h-4 w-4" />
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <motion.div
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20">
              <BellRing className="h-5.5 w-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                Notification Templates
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Manage SMS, Email, and In-App notification templates
              </p>
            </div>
          </div>
          <Button
            onClick={openCreateDialog}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            New Template
          </Button>
        </motion.div>

        {/* Stats Bar */}
        {!loading && templates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="grid grid-cols-3 gap-3"
          >
            {[
              { label: 'Total', value: stats.total, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
              { label: 'Active', value: stats.active, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
              { label: 'Inactive', value: stats.inactive, color: 'from-gray-400 to-gray-500', bg: 'bg-gray-50 dark:bg-gray-800/50' },
            ].map((stat) => (
              <Card key={stat.label} className="border-0 shadow-sm">
                <CardContent className={cn('p-3 flex items-center gap-3', stat.bg)}>
                  <span className="text-lg font-bold bg-gradient-to-r bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }}>
                    <span className={cn(stat.label === 'Inactive' ? 'text-gray-500 dark:text-gray-400' : 'text-emerald-700 dark:text-emerald-300')}>{stat.value}</span>
                  </span>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{stat.label}</span>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        )}

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 space-y-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search templates by name, type, or body..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Category Filter Pills */}
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
                  Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categoryConfig.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <motion.button
                        key={cat.key}
                        onClick={() => setActiveCategory(cat.key)}
                        className={cn(
                          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                          activeCategory === cat.key
                            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/25'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                        )}
                        whileTap={{ scale: 0.96 }}
                      >
                        <Icon className="h-3 w-3" />
                        {cat.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Type Filter Pills */}
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
                  Type
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {typeConfig.map((t) => {
                    const Icon = t.icon;
                    return (
                      <motion.button
                        key={t.key}
                        onClick={() => setActiveType(t.key)}
                        className={cn(
                          'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                          activeType === t.key
                            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/25'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                        )}
                        whileTap={{ scale: 0.96 }}
                      >
                        <Icon className="h-3 w-3" />
                        {t.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Templates Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-52 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredTemplates.length === 0 ? (
          <motion.div
            {...fadeInUp}
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 dark:border-gray-700 py-16"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-3">
              <BellRing className="h-7 w-7 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              No templates found
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Try a different search or category filter
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredTemplates.map((template, idx) => {
                const TypeIcon = typeIcons[template.type] || FileText;
                const variables: string[] = JSON.parse(template.variables || '[]');

                return (
                  <motion.div
                    key={template.id}
                    {...fadeInUp}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: idx * 0.06 }}
                  >
                    <Card className={cn(
                      'border-0 shadow-sm hover:shadow-md transition-all duration-200 h-full overflow-hidden',
                      !template.isActive && 'opacity-60'
                    )}>
                      {/* Top accent line */}
                      <div className={cn(
                        'h-1',
                        template.isActive
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                          : 'bg-gray-200 dark:bg-gray-700'
                      )} />

                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          {/* Type Icon */}
                          <div className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                            typeColors[template.type] || 'bg-gray-100'
                          )}>
                            <TypeIcon className="h-5 w-5" />
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                                {template.name}
                              </h3>
                              <Badge
                                variant="outline"
                                className={cn('text-[10px] border-0 px-2 py-0 shrink-0', typeColors[template.type])}
                              >
                                {template.type}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={cn('text-[10px] border-0 px-2 py-0 shrink-0', categoryColors[template.category])}
                              >
                                {template.category}
                              </Badge>
                            </div>

                            {/* Active/Inactive Indicator */}
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className={cn(
                                'h-2 w-2 rounded-full',
                                template.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                              )} />
                              <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                                {template.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>

                            {/* Body preview with highlighted variables */}
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-3">
                              {highlightVariables(template.body)}
                            </p>

                            {/* Variables */}
                            {variables.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1">
                                {variables.map((v) => (
                                  <span
                                    key={v}
                                    className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400"
                                  >
                                    <Zap className="h-2.5 w-2.5" />
                                    {v}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Subject (for email) */}
                            {template.subject && (
                              <p className="mt-1.5 text-[10px] text-gray-400 dark:text-gray-500 truncate">
                                Subject: {highlightVariables(template.subject)}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditDialog(template)}
                                className="h-7 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Edit</TooltipContent>
                          </Tooltip>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openPreview(template)}
                                className="h-7 text-gray-400 hover:text-teal-600 dark:hover:text-teal-400"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Preview</TooltipContent>
                          </Tooltip>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleActive(template)}
                                className={cn(
                                  'h-7',
                                  template.isActive
                                    ? 'text-gray-400 hover:text-amber-600 dark:hover:text-amber-400'
                                    : 'text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                                )}
                              >
                                {template.isActive ? (
                                  <PowerOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Power className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{template.isActive ? 'Deactivate' : 'Activate'}</TooltipContent>
                          </Tooltip>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopy(template)}
                                className="h-7 text-gray-400 hover:text-violet-600 dark:hover:text-violet-400"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Copy template</TooltipContent>
                          </Tooltip>

                          <div className="flex-1" />

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => confirmDelete(template)}
                                className="h-7 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete</TooltipContent>
                          </Tooltip>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Summary stats */}
        {!loading && templates.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-xs text-gray-400 dark:text-gray-500"
          >
            Showing {filteredTemplates.length} of {templates.length} templates
          </motion.div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          if (!open) resetForm();
          setDialogOpen(open);
        }}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-gray-900 dark:text-gray-100">
                {editingTemplate ? 'Edit Template' : 'Create New Template'}
              </DialogTitle>
              <DialogDescription>
                {editingTemplate
                  ? 'Modify the notification template details below.'
                  : 'Create a new notification template with dynamic variables using {{variableName}} syntax.'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              {/* Template Name */}
              <div className="space-y-1.5">
                <Label htmlFor="tpl-name" className="text-xs font-semibold">
                  Template Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="tpl-name"
                  placeholder="e.g., Fee Payment Reminder"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              {/* Type & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="tpl-type" className="text-xs font-semibold">
                    Type <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formType} onValueChange={setFormType}>
                    <SelectTrigger id="tpl-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tpl-category" className="text-xs font-semibold">
                    Category
                  </Label>
                  <Select value={formCategory} onValueChange={setFormCategory}>
                    <SelectTrigger id="tpl-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c.charAt(0) + c.slice(1).toLowerCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Subject (for Email) */}
              <AnimatePresence>
                {formType === 'EMAIL' && (
                  <motion.div
                    className="space-y-1.5"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Label htmlFor="tpl-subject" className="text-xs font-semibold">
                      Email Subject
                    </Label>
                    <Input
                      id="tpl-subject"
                      placeholder="e.g., Fee Payment Due - {{studentName}}"
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Variable Suggestions */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  <Sparkles className="inline h-3 w-3 mr-1 text-amber-500" />
                  Suggested Variables ({formCategory})
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedVars.map((v) => {
                    const isUsed = formVariables.includes(v);
                    return (
                      <motion.button
                        key={v}
                        type="button"
                        onClick={() => insertVariable(v)}
                        disabled={isUsed}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-all',
                          isUsed
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-400 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-500 cursor-default'
                            : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/20 dark:hover:text-emerald-400 cursor-pointer'
                        )}
                        whileTap={!isUsed ? { scale: 0.95 } : undefined}
                      >
                        {isUsed ? (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        ) : (
                          <Plus className="h-2.5 w-2.5" />
                        )}
                        {v}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Body */}
              <div className="space-y-1.5">
                <Label htmlFor="tpl-body" className="text-xs font-semibold">
                  Template Body <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="tpl-body"
                  placeholder="Write your template here. Use {{variableName}} for dynamic values..."
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  rows={6}
                  className="text-sm"
                />
              </div>

              {/* Detected Variables */}
              {formVariables.length > 0 && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Detected Variables
                  </Label>
                  <div className="flex flex-wrap gap-1.5">
                    {formVariables.map((v) => (
                      <Badge
                        key={v}
                        variant="outline"
                        className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800"
                      >
                        {`{{${v}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Toggle */}
              <div className="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Active
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    Template will be available for use
                  </p>
                </div>
                <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => { resetForm(); setDialogOpen(false); }}
                  className="text-gray-600 dark:text-gray-400"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={!formName || !formType || !formBody || saving}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                >
                  {saving && (
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  )}
                  {editingTemplate ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-gray-900 dark:text-gray-100">
                Template Preview
              </DialogTitle>
            </DialogHeader>
            {previewTemplate && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant="outline"
                    className={cn('text-xs border-0 px-2.5 py-0.5', typeColors[previewTemplate.type])}
                  >
                    {previewTemplate.type}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn('text-xs border-0 px-2.5 py-0.5', categoryColors[previewTemplate.category])}
                  >
                    {previewTemplate.category}
                  </Badge>
                  <span className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                    previewTemplate.isActive
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                  )}>
                    {previewTemplate.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {previewTemplate.subject && (
                  <div>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Subject</p>
                    <div className="rounded-lg bg-teal-50 dark:bg-teal-950/20 p-3 text-sm text-gray-700 dark:text-gray-300">
                      {highlightVariables(previewTemplate.subject)}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Body</p>
                  <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-4 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {highlightVariables(previewTemplate.body)}
                  </div>
                </div>

                {(() => {
                  const vars: string[] = JSON.parse(previewTemplate.variables || '[]');
                  return vars.length > 0 ? (
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Variables</p>
                      <div className="flex flex-wrap gap-1.5">
                        {vars.map((v) => (
                          <span
                            key={v}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
                          >
                            <Zap className="h-3 w-3" />
                            {`{{${v}}}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}

                <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <span>Created: {new Date(previewTemplate.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span>Updated: {new Date(previewTemplate.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Template</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete <strong>&quot;{deleteTarget?.name}&quot;</strong>? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete();
                }}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 text-white focus:ring-red-500"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
