'use client';

import { useEffect, useState } from 'react';
import { apiFetch, apiPost } from '@/lib/api';
import { useStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Bell,
  Plus,
  AlertTriangle,
  AlertCircle,
  Info,
  Clock,
  Loader2,
  Megaphone,
  Search,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  targetAudience: string;
  authorName: string;
  createdAt: string;
}

const priorityConfig: Record<string, { color: string; icon: any; bg: string; borderGradient: string; dotColor: string }> = {
  URGENT: { color: 'text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800', icon: AlertTriangle, bg: 'bg-red-50 dark:bg-red-900/20', borderGradient: 'from-red-500 to-rose-500', dotColor: 'bg-red-500' },
  HIGH: { color: 'text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800', icon: AlertCircle, bg: 'bg-orange-50 dark:bg-orange-900/20', borderGradient: 'from-orange-500 to-amber-500', dotColor: 'bg-orange-500' },
  MEDIUM: { color: 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800', icon: Info, bg: 'bg-amber-50 dark:bg-amber-900/20', borderGradient: 'from-amber-500 to-yellow-500', dotColor: 'bg-amber-500' },
  LOW: { color: 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700', icon: Bell, bg: 'bg-gray-50 dark:bg-gray-800/50', borderGradient: 'from-gray-400 to-gray-500', dotColor: 'bg-gray-400' },
};

const priorityFilters = [
  { key: 'all', label: 'All', dotColor: 'bg-emerald-500' },
  { key: 'URGENT', label: 'Urgent', dotColor: 'bg-red-500' },
  { key: 'HIGH', label: 'High', dotColor: 'bg-orange-500' },
  { key: 'MEDIUM', label: 'Medium', dotColor: 'bg-amber-500' },
  { key: 'LOW', label: 'Low', dotColor: 'bg-gray-400' },
];

export default function NoticeBoard() {
  const { user } = useStore();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchNotices() {
      try {
        const data = await apiFetch<NoticeItem[]>('/api/notices');
        setNotices(data);
      } catch {
        setNotices([
          { id: '1', title: 'Annual Sports Day - June 15th', content: 'All students must report to the ground by 8 AM. Parents are invited to attend the event. Students should wear their house jerseys. Lunch will be provided by the school. Prize distribution ceremony at 3 PM.', priority: 'HIGH', targetAudience: 'ALL', authorName: 'Dr. Rajesh Kumar', createdAt: '2025-06-01T10:00:00Z' },
          { id: '2', title: 'Parent-Teacher Meeting Scheduled', content: 'PTM for Classes 8-10 will be held on June 20th. Parents are requested to bring the student progress cards. Time slots will be allotted class-wise.', priority: 'URGENT', targetAudience: 'PARENTS', authorName: 'Dr. Rajesh Kumar', createdAt: '2025-05-30T09:00:00Z' },
          { id: '3', title: 'Summer Vacation Notice', content: 'School will remain closed from June 25th to July 10th for summer vacation. Students should complete their holiday homework. The school reopens on July 11th.', priority: 'MEDIUM', targetAudience: 'ALL', authorName: 'Dr. Rajesh Kumar', createdAt: '2025-05-25T14:00:00Z' },
          { id: '4', title: 'New Library Books Arrived', content: 'We have added 200+ new books to the school library. Students can issue books from Monday. Each student can borrow up to 2 books at a time.', priority: 'LOW', targetAudience: 'STUDENTS', authorName: 'Mrs. Lakshmi Iyer', createdAt: '2025-05-20T11:00:00Z' },
          { id: '5', title: 'Mid-Term Exam Schedule Released', content: 'Mid-term examinations for all classes will begin from July 15th. Detailed timetable will be shared with class teachers. Students should start preparing now.', priority: 'HIGH', targetAudience: 'ALL', authorName: 'Dr. Rajesh Kumar', createdAt: '2025-05-18T08:00:00Z' },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchNotices();
  }, []);

  const handleCreateNotice = async (data: { title: string; content: string; priority: string; targetAudience: string }) => {
    try {
      await apiPost('/api/notices', data);
      toast.success('Notice published successfully!');
      setShowForm(false);
      // Refresh notices
      const fresh = await apiFetch<NoticeItem[]>('/api/notices');
      setNotices(fresh);
    } catch (err: any) {
      toast.error(err.message || 'Failed to publish notice');
    }
  };

  const filteredNotices = notices.filter((n) => {
    const matchPriority = priorityFilter === 'all' || n.priority === priorityFilter;
    const matchSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchPriority && matchSearch;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        {...fadeInUp}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Notice Board</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{filteredNotices.length} notices</p>
        </div>
        {user?.role === 'ADMIN' && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-200"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1" /> New Notice
          </Button>
        )}
      </motion.div>

      {/* Search Bar */}
      <motion.div
        className="relative"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-100/60 to-teal-100/60 dark:from-emerald-900/30 dark:to-teal-900/30 pointer-events-none" />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500 z-10" />
        <Input
          placeholder="Search notices..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 relative z-10 border-emerald-200 dark:border-emerald-800 focus-visible:ring-emerald-400 bg-white/80 dark:bg-gray-800/80"
        />
      </motion.div>

      {/* Priority Filter Row */}
      <motion.div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        {...fadeInUp}
        transition={{ duration: 0.3, delay: 0.12 }}
      >
        {priorityFilters.map((f) => (
          <button
            key={f.key}
            onClick={() => setPriorityFilter(f.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap ${
              priorityFilter === f.key
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-sm'
                : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <div className={`h-2 w-2 rounded-full ${priorityFilter === f.key ? 'bg-emerald-500' : f.dotColor}`} />
            {f.label}
          </button>
        ))}
      </motion.div>

      {/* Notice List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : filteredNotices.length > 0 ? (
        <div className="space-y-3">
          {filteredNotices.map((notice, idx) => {
            const config = priorityConfig[notice.priority] || priorityConfig.MEDIUM;
            const PriorityIcon = config.icon;
            const isExpanded = expandedId === notice.id;

            return (
              <motion.div
                key={notice.id}
                {...fadeInUp}
                transition={{ duration: 0.35, delay: 0.08 * idx }}
              >
                <Card
                  className={`border-0 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer rounded-xl overflow-hidden ${config.bg}`}
                  onClick={() => setExpandedId(isExpanded ? null : notice.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex">
                      {/* Gradient left border */}
                      <div className={`w-1 rounded-full bg-gradient-to-b ${config.borderGradient} shrink-0 mr-3`} />
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${config.color.split(' ')[1]}`}>
                          <PriorityIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{notice.title}</h3>
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.color}`}>
                              {notice.priority}
                            </Badge>
                            {notice.targetAudience !== 'ALL' && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-white/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700">
                                {notice.targetAudience}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <span>{notice.authorName}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {getRelativeTime(notice.createdAt)}
                            </span>
                          </div>
                          <p className={`text-sm text-gray-600 dark:text-gray-300 mt-2 transition-all duration-200 ${isExpanded ? 'line-clamp-none' : 'line-clamp-2'}`}>
                            {notice.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div
          className="text-center py-16"
          {...fadeInUp}
          transition={{ duration: 0.4 }}
        >
          <div className="relative inline-flex items-center justify-center mb-4">
            <div className="absolute h-24 w-24 rounded-full bg-emerald-50 dark:bg-emerald-950/30" />
            <div className="absolute h-18 w-18 rounded-full bg-emerald-100/60 dark:bg-emerald-900/20" style={{ width: '72px', height: '72px' }} />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <Megaphone className="h-8 w-8 text-emerald-400 dark:text-emerald-500" />
            </div>
          </div>
          <p className="text-gray-700 dark:text-gray-300 font-semibold text-base">
            {searchQuery || priorityFilter !== 'all' ? 'No matching notices' : 'No notices yet'}
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1.5 max-w-xs mx-auto">
            {searchQuery || priorityFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Notices will appear here when published'}
          </p>
          {(searchQuery || priorityFilter !== 'all') && (
            <Button
              variant="outline"
              className="mt-4 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
              size="sm"
              onClick={() => { setSearchQuery(''); setPriorityFilter('all'); }}
            >
              Clear Filters
            </Button>
          )}
        </motion.div>
      )}

      <NoticeForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreateNotice}
      />
    </div>
  );
}

// Notice Form Component
function NoticeForm({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; content: string; priority: string; targetAudience: string }) => void;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ title, content, priority, targetAudience });
    } finally {
      setLoading(false);
    }
  };

  const currentPriorityConfig = priorityConfig[priority] || priorityConfig.MEDIUM;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-xl">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 -mx-6 -mt-6 px-6 pt-6 pb-4 rounded-t-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Publish New Notice
            </DialogTitle>
            <p className="text-emerald-100 text-sm mt-0.5">Your notice will be visible to the selected audience</p>
          </DialogHeader>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-gray-700 dark:text-gray-300 font-medium">Title *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Notice title"
              required
              className="border-gray-200 focus-visible:ring-emerald-400 focus-visible:border-emerald-400"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-gray-700 dark:text-gray-300 font-medium">Content *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the notice content here..."
              rows={5}
              required
              className="border-gray-200 focus-visible:ring-emerald-400 focus-visible:border-emerald-400 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-gray-700 dark:text-gray-300 font-medium">Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="border-gray-200">
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${currentPriorityConfig.dotColor}`} />
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-gray-400" />
                      Low
                    </div>
                  </SelectItem>
                  <SelectItem value="MEDIUM">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-amber-500" />
                      Medium
                    </div>
                  </SelectItem>
                  <SelectItem value="HIGH">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-orange-500" />
                      High
                    </div>
                  </SelectItem>
                  <SelectItem value="URGENT">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-red-500" />
                      Urgent
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700 dark:text-gray-300 font-medium">Audience</Label>
              <Select value={targetAudience} onValueChange={setTargetAudience}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Everyone</SelectItem>
                  <SelectItem value="TEACHERS">Teachers</SelectItem>
                  <SelectItem value="PARENTS">Parents</SelectItem>
                  <SelectItem value="STUDENTS">Students</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800">
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-200"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bell className="h-4 w-4 mr-2" />}
              Publish Notice
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
