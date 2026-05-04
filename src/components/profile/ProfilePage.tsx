'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiFetch, apiPut } from '@/lib/api';
import { useStore } from '@/store';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Edit3,
  GraduationCap,
  Briefcase,
  MapPin,
  Users as UsersIcon,
  Hash,
  Heart,
  Cake,
  School,
  UserCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────────

interface TeacherProfileData {
  employeeId: string;
  qualification: string | null;
  specialization: string | null;
}

interface ChildData {
  id: string;
  rollNumber: string;
  admissionNo: string;
  user: { name: string };
  class: { name: string; section: string };
}

interface ParentProfileData {
  occupation: string | null;
  address: string | null;
  children: ChildData[];
}

interface StudentProfileData {
  rollNumber: string;
  admissionNo: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string | null;
  address: string | null;
  admissionDate: string;
  class: { name: string; section: string; grade: number };
  parent: { user: { name: string; phone: string | null } } | null;
}

interface ProfileData {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  avatar: string | null;
  isActive: boolean;
  createdAt: string;
  teacherProfile: TeacherProfileData | null;
  parentProfile: ParentProfileData | null;
  studentProfile: StudentProfileData | null;
}

// ─── Config ─────────────────────────────────────────────────────────

const roleConfig: Record<string, { bg: string; text: string; dot: string; gradient: string; lightBg: string }> = {
  ADMIN: { bg: 'bg-emerald-100/80', text: 'text-emerald-800', dot: 'bg-emerald-500', gradient: 'from-emerald-500 to-teal-500', lightBg: 'bg-emerald-50' },
  TEACHER: { bg: 'bg-amber-100/80', text: 'text-amber-800', dot: 'bg-amber-500', gradient: 'from-amber-500 to-orange-500', lightBg: 'bg-amber-50' },
  PARENT: { bg: 'bg-teal-100/80', text: 'text-teal-800', dot: 'bg-teal-500', gradient: 'from-teal-500 to-cyan-500', lightBg: 'bg-teal-50' },
  STUDENT: { bg: 'bg-violet-100/80', text: 'text-violet-800', dot: 'bg-violet-500', gradient: 'from-violet-500 to-purple-500', lightBg: 'bg-violet-50' },
};

const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateShort(dateStr: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ─── Info Row ───────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value, color = 'text-gray-600' }: {
  icon: React.ElementType;
  label: string;
  value: string | null | undefined;
  color?: string;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg bg-gray-50/80 dark:bg-gray-800/50 hover:bg-gray-100/80 dark:hover:bg-gray-700/50 transition-colors">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${color === 'text-gray-600' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-0.5 truncate">{value || '-'}</p>
      </div>
    </div>
  );
}

// ─── Loading Skeleton ──────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="rounded-xl border-0 shadow-sm bg-white dark:bg-gray-900 p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-5 w-20" />
          </div>
        </div>
      </div>
      {/* Cards skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-xl border-0 shadow-sm bg-white dark:bg-gray-900 p-6 space-y-4">
            <Skeleton className="h-5 w-32" />
            <div className="space-y-3">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────

export default function ProfilePage() {
  const { user, setUser } = useStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await apiFetch<ProfileData>('/api/profile');
      setProfile(data);
      setEditName(data.name);
      setEditPhone(data.phone || '');
      setEditAddress(
        data.parentProfile?.address ||
        data.studentProfile?.address ||
        ''
      );
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSave = async () => {
    if (!editName.trim()) {
      toast.error('Name is required');
      return;
    }
    setSaving(true);
    try {
      const updated = await apiPut<{ id: string; email: string; name: string; phone: string | null; role: string; avatar: string | null; isActive: boolean }>('/api/profile', {
        name: editName.trim(),
        phone: editPhone.trim() || null,
        address: editAddress.trim() || null,
      });
      // Update local profile
      setProfile((prev) => prev ? { ...prev, name: updated.name, phone: updated.phone } : prev);
      // Update store
      if (user) {
        setUser({ ...user, name: updated.name, phone: updated.phone || undefined });
      }
      setEditOpen(false);
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ProfileSkeleton />;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
        <AlertCircle className="h-12 w-12 mb-3 opacity-50" />
        <p className="text-sm">Unable to load profile</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={fetchProfile}>
          Try Again
        </Button>
      </div>
    );
  }

  const role = roleConfig[profile.role] || roleConfig.STUDENT;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Title */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4 }}>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">My Profile</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View and manage your account information</p>
      </motion.div>

      {/* ─── Profile Header Card ─────────────────────────────────── */}
      <motion.div
        {...fadeInUp}
        transition={{ duration: 0.4, delay: 0.1 }}
        className={`rounded-xl shadow-sm bg-gradient-to-br ${role.gradient} p-6 text-white relative overflow-hidden`}
      >
        {/* Decorative circles */}
        <div className="absolute -top-8 -right-8 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-white/5" />

        <div className="relative flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
          {/* Avatar */}
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-2xl font-bold border-2 border-white/30 shadow-lg">
            {getInitials(profile.name)}
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold">{profile.name}</h2>
            <p className="text-white/80 text-sm mt-0.5 flex items-center gap-1.5 justify-center sm:justify-start">
              <Mail className="h-3.5 w-3.5" />
              {profile.email}
            </p>
            <div className="mt-2 flex items-center gap-2 justify-center sm:justify-start">
              <Badge className="bg-white/20 text-white border-0 text-xs font-semibold px-2.5 py-0.5 backdrop-blur-sm">
                {profile.role}
              </Badge>
              {profile.isActive ? (
                <span className="flex items-center gap-1 text-xs text-white/80">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-red-200">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Inactive
                </span>
              )}
            </div>
          </div>

          {/* Edit Button */}
          <Button
            variant="outline"
            className="bg-white/20 text-white border-white/30 hover:bg-white/30 hover:text-white backdrop-blur-sm rounded-xl font-medium"
            onClick={() => setEditOpen(true)}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </motion.div>

      {/* ─── Info Grid ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Column: Basic Info */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.2 }}>
          <Card className="border-0 shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${role.lightBg}`}>
                  <User className={`h-4 w-4 ${role.text}`} />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  Basic Information
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <InfoRow icon={User} label="Full Name" value={profile.name} />
              <InfoRow icon={Mail} label="Email Address" value={profile.email} />
              <InfoRow icon={Phone} label="Phone Number" value={profile.phone} />
              <InfoRow icon={Shield} label="Role" value={profile.role} />
              <InfoRow icon={Calendar} label="Member Since" value={formatDateShort(profile.createdAt)} />
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column: Role-Specific Info */}
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="border-0 shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${role.lightBg}`}>
                  {profile.role === 'ADMIN' && <Shield className={`h-4 w-4 ${role.text}`} />}
                  {profile.role === 'TEACHER' && <GraduationCap className={`h-4 w-4 ${role.text}`} />}
                  {profile.role === 'PARENT' && <UserCheck className={`h-4 w-4 ${role.text}`} />}
                  {profile.role === 'STUDENT' && <School className={`h-4 w-4 ${role.text}`} />}
                </div>
                <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {profile.role === 'ADMIN' && 'Admin Details'}
                  {profile.role === 'TEACHER' && 'Professional Details'}
                  {profile.role === 'PARENT' && 'Parent Details'}
                  {profile.role === 'STUDENT' && 'Academic Details'}
                </CardTitle>
                </div>
              </CardHeader>
            <CardContent className="space-y-2">
              {profile.role === 'TEACHER' && profile.teacherProfile && (
                <>
                  <InfoRow icon={Hash} label="Employee ID" value={profile.teacherProfile.employeeId} color="text-amber-600" />
                  <InfoRow icon={GraduationCap} label="Qualification" value={profile.teacherProfile.qualification} color="text-amber-600" />
                  <InfoRow icon={Briefcase} label="Specialization" value={profile.teacherProfile.specialization} color="text-amber-600" />
                </>
              )}

              {profile.role === 'PARENT' && profile.parentProfile && (
                <>
                  <InfoRow icon={Briefcase} label="Occupation" value={profile.parentProfile.occupation} color="text-teal-600" />
                  <InfoRow icon={MapPin} label="Address" value={profile.parentProfile.address} color="text-teal-600" />
                </>
              )}

              {profile.role === 'STUDENT' && profile.studentProfile && (
                <>
                  <InfoRow icon={Hash} label="Roll Number" value={profile.studentProfile.rollNumber} color="text-violet-600" />
                  <InfoRow icon={Hash} label="Admission No" value={profile.studentProfile.admissionNo} color="text-violet-600" />
                  <InfoRow
                    icon={School}
                    label="Class & Section"
                    value={`${profile.studentProfile.class.name} - ${profile.studentProfile.class.section}`}
                    color="text-violet-600"
                  />
                  <InfoRow icon={Cake} label="Date of Birth" value={formatDate(profile.studentProfile.dateOfBirth)} color="text-violet-600" />
                  <InfoRow icon={User} label="Gender" value={profile.studentProfile.gender} color="text-violet-600" />
                  <InfoRow icon={Heart} label="Blood Group" value={profile.studentProfile.bloodGroup} color="text-violet-600" />
                  <InfoRow icon={MapPin} label="Address" value={profile.studentProfile.address} color="text-violet-600" />
                  {profile.studentProfile.parent && (
                    <InfoRow icon={Phone} label="Parent / Guardian" value={profile.studentProfile.parent.user.name} color="text-violet-600" />
                  )}
                </>
              )}

              {profile.role === 'ADMIN' && (
                <div className="text-center py-4">
                  <Shield className="h-10 w-10 mx-auto text-emerald-300 mb-2" />
                  <p className="text-sm text-gray-500">
                    System administrator with full access to all modules and settings.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ─── Children List (PARENT only) ─────────────────────────── */}
      {profile.role === 'PARENT' && profile.parentProfile && profile.parentProfile.children.length > 0 && (
        <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.4 }}>
          <Card className="border-0 shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50">
                  <UsersIcon className="h-4 w-4 text-teal-600" />
                </div>
                <CardTitle className="text-base font-semibold text-gray-900">
                  My Children
                </CardTitle>
                <Badge className="bg-teal-100 text-teal-700 border-0 font-bold ml-auto">
                  {profile.parentProfile.children.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile.parentProfile.children.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 p-3.5 hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 text-white text-sm font-bold shrink-0 shadow-sm">
                      {getInitials(child.user.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{child.user.name}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <School className="h-3 w-3" />
                          {child.class.name}-{child.class.section}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span className="flex items-center gap-1">
                          <Hash className="h-3 w-3" />
                          {child.rollNumber}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* ─── Account Info ────────────────────────────────────────── */}
      <motion.div {...fadeInUp} transition={{ duration: 0.4, delay: 0.5 }}>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                <Shield className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </div>
              <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">
                Account Information
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <InfoRow icon={Mail} label="Email (read-only)" value={profile.email} />
              <InfoRow icon={Calendar} label="Account Created" value={formatDate(profile.createdAt)} />
              <InfoRow
                icon={CheckCircle2}
                label="Account Status"
                value={profile.isActive ? 'Active' : 'Inactive'}
                color={profile.isActive ? 'text-emerald-600' : 'text-red-500'}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ─── Edit Dialog ─────────────────────────────────────────── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-emerald-600" />
              Edit Profile
            </DialogTitle>
            <DialogDescription>
              Update your personal information. Click save to apply changes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Full Name
              </Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your full name"
                className="rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-phone" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Phone Number
              </Label>
              <Input
                id="edit-phone"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="rounded-lg"
              />
            </div>
            {(profile.role === 'PARENT' || profile.role === 'STUDENT') && (
              <div className="space-y-2">
                <Label htmlFor="edit-address" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Address
                </Label>
                <Input
                  id="edit-address"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Enter your address"
                  className="rounded-lg"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-lg"
              onClick={() => setEditOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={handleSave}
              disabled={saving || !editName.trim()}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
