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
} from 'lucide-react';
import { toast } from 'sonner';

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  targetAudience: string;
  authorName: string;
  createdAt: string;
}

const priorityConfig: Record<string, { color: string; icon: any; bg: string }> = {
  URGENT: { color: 'text-red-700 bg-red-100 border-red-200', icon: AlertTriangle, bg: 'bg-red-50' },
  HIGH: { color: 'text-orange-700 bg-orange-100 border-orange-200', icon: AlertCircle, bg: 'bg-orange-50' },
  MEDIUM: { color: 'text-amber-700 bg-amber-100 border-amber-200', icon: Info, bg: 'bg-amber-50' },
  LOW: { color: 'text-gray-700 bg-gray-100 border-gray-200', icon: Bell, bg: 'bg-gray-50' },
};

export default function NoticeBoard() {
  const { user } = useStore();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notice Board</h1>
          <p className="text-sm text-gray-500 mt-0.5">{notices.length} notices</p>
        </div>
        {user?.role === 'ADMIN' && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1" /> New Notice
          </Button>
        )}
      </div>

      {/* Notice List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : notices.length > 0 ? (
        <div className="space-y-3">
          {notices.map((notice) => {
            const config = priorityConfig[notice.priority] || priorityConfig.MEDIUM;
            const PriorityIcon = config.icon;
            const isExpanded = expandedId === notice.id;

            return (
              <Card
                key={notice.id}
                className={`border-0 shadow-sm hover:shadow-md transition-all cursor-pointer ${config.bg}`}
                onClick={() => setExpandedId(isExpanded ? null : notice.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${config.color.split(' ')[1]}`}>
                      <PriorityIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-gray-900">{notice.title}</h3>
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.color}`}>
                          {notice.priority}
                        </Badge>
                        {notice.targetAudience !== 'ALL' && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-white text-gray-500 border-gray-200">
                            {notice.targetAudience}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <span>{notice.authorName}</span>
                        <span>•</span>
                        <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <p className={`text-sm text-gray-600 mt-2 transition-all ${isExpanded ? 'line-clamp-none' : 'line-clamp-2'}`}>
                        {notice.content}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No notices yet</p>
          <p className="text-gray-400 text-sm mt-1">Notices will appear here when published</p>
        </div>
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

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900">Publish New Notice</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label>Title *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Notice title"
              required
            />
          </div>
          <div className="space-y-1">
            <Label>Content *</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the notice content here..."
              rows={5}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Audience</Label>
              <Select value={targetAudience} onValueChange={setTargetAudience}>
                <SelectTrigger>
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
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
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
