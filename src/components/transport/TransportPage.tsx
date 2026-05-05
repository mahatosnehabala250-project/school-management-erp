'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store';
import {
  Bus,
  Plus,
  MapPin,
  Phone,
  User,
  Users,
  ChevronRight,
  Search,
  X,
  Route,
  CircleDot,
  Navigation,
  Clock,
  Gauge,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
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
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ─── Vehicle Type Colors ────────────────────────────────────
const vehicleColors: Record<string, {
  bg: string;
  gradient: string;
  light: string;
  text: string;
  badge: string;
  ring: string;
  shadow: string;
  avatar: string;
  darkLight: string;
}> = {
  BUS: {
    bg: 'bg-emerald-100',
    gradient: 'from-emerald-500 to-emerald-600',
    light: 'bg-emerald-50',
    text: 'text-emerald-700',
    badge: 'bg-emerald-100 text-emerald-700',
    ring: 'ring-emerald-500/20',
    shadow: 'shadow-emerald-500/20',
    avatar: 'from-emerald-400 to-emerald-600',
    darkLight: 'dark:bg-emerald-950/50',
  },
  VAN: {
    bg: 'bg-amber-100',
    gradient: 'from-amber-500 to-amber-600',
    light: 'bg-amber-50',
    text: 'text-amber-700',
    badge: 'bg-amber-100 text-amber-700',
    ring: 'ring-amber-500/20',
    shadow: 'shadow-amber-500/20',
    avatar: 'from-amber-400 to-amber-600',
    darkLight: 'dark:bg-amber-950/50',
  },
  AUTO: {
    bg: 'bg-teal-100',
    gradient: 'from-teal-500 to-teal-600',
    light: 'bg-teal-50',
    text: 'text-teal-700',
    badge: 'bg-teal-100 text-teal-700',
    ring: 'ring-teal-500/20',
    shadow: 'shadow-teal-500/20',
    avatar: 'from-teal-400 to-teal-600',
    darkLight: 'dark:bg-teal-950/50',
  },
};

const vehicleIcons: Record<string, string> = {
  BUS: '🚌',
  VAN: '🚐',
  AUTO: '🛺',
};

const vehicleLabels: Record<string, string> = {
  BUS: 'Bus',
  VAN: 'Van',
  AUTO: 'Auto',
};

// ─── Animation Variants ─────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

// ─── SVG Capacity Arc ───────────────────────────────────────
function CapacityArc({ percentage, size = 64, strokeWidth = 6, delay = 0 }: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  delay?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  const color = percentage >= 90
    ? '#ef4444'
    : percentage >= 70
      ? '#f59e0b'
      : '#10b981';

  const bgColor = percentage >= 90
    ? 'text-red-500/20'
    : percentage >= 70
      ? 'text-amber-500/20'
      : 'text-emerald-500/20';

  const textColor = percentage >= 90
    ? 'text-red-600 dark:text-red-400'
    : percentage >= 70
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className={cn('transform -rotate-90', bgColor)} width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, delay, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className={cn('text-sm font-bold leading-none', textColor)}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.3 }}
        >
          {Math.round(percentage)}%
        </motion.span>
      </div>
    </div>
  );
}

// ─── Student Avatar ─────────────────────────────────────────
function StudentAvatar({ name, gradient }: { name: string; gradient: string }) {
  const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={cn(
      'flex h-8 w-8 items-center justify-center rounded-full text-white text-[11px] font-bold shadow-sm bg-gradient-to-br shrink-0',
      gradient,
    )}>
      {initials}
    </div>
  );
}

// ─── Driver Card ────────────────────────────────────────────
function DriverCard({ name, phone, vehicleType }: { name: string; phone: string; vehicleType: string }) {
  const vc = vehicleColors[vehicleType] || vehicleColors.BUS;
  const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={cn(
      'flex items-center gap-3 rounded-xl p-3 border transition-all hover:shadow-sm',
      'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800',
    )}>
      <div className={cn(
        'flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-white text-sm font-bold shadow-md',
        'from-amber-400 to-orange-500',
      )}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <User className="h-3 w-3 text-gray-400 dark:text-gray-500" />
          <span className="text-xs text-gray-500 dark:text-gray-400">Driver</span>
        </div>
      </div>
      <motion.a
        href={`tel:${phone}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium',
          'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-400',
          'hover:bg-teal-100 dark:hover:bg-teal-950/80 transition-colors',
        )}
      >
        <Phone className="h-3 w-3" />
        <span className="hidden sm:inline">{phone}</span>
        <span className="sm:hidden">Call</span>
      </motion.a>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────
export default function TransportPage() {
  const { user } = useStore();
  const [routes, setRoutes] = useState<any[]>([]);
  const [myAssignment, setMyAssignment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [routeDialogOpen, setRouteDialogOpen] = useState(false);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedRoute, setSelectedRoute] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRoute, setExpandedRoute] = useState<string | null>(null);

  // Form state
  const [routeForm, setRouteForm] = useState({ name: '', busNumber: '', driverName: '', driverPhone: '', capacity: '40', vehicleType: 'BUS' });
  const [assignForm, setAssignForm] = useState({ studentId: '', pickupPoint: '', dropPoint: '', fee: '' });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      if (user?.role === 'STUDENT' || user?.role === 'PARENT') {
        const res = await fetch('/api/transport', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          setMyAssignment(data);
        }
      } else {
        const res = await fetch('/api/transport', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          setRoutes(data);
        }
        // Fetch students for assignment dialog
        const studentsRes = await fetch('/api/students', { headers: { Authorization: `Bearer ${token}` } });
        if (studentsRes.ok) {
          const studentsData = await studentsRes.json();
          setStudents(studentsData);
        }
      }
    } catch (err) {
      console.error('Fetch transport error:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createRoute = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/transport', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(routeForm),
      });
      if (res.ok) {
        setRouteDialogOpen(false);
        setRouteForm({ name: '', busNumber: '', driverName: '', driverPhone: '', capacity: '40', vehicleType: 'BUS' });
        fetchData();
      }
    } catch (err) {
      console.error('Create route error:', err);
    }
  };

  const assignStudent = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/transport/assign', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...assignForm, routeId: selectedRoute }),
      });
      if (res.ok) {
        setAssignDialogOpen(false);
        setAssignForm({ studentId: '', pickupPoint: '', dropPoint: '', fee: '' });
        setSelectedRoute('');
        fetchData();
      }
    } catch (err) {
      console.error('Assign student error:', err);
    }
  };

  const toggleAssignmentStatus = async (assignmentId: string, currentStatus: string) => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const res = await fetch(`/api/transport/assign/${assignmentId}?XTransformPort=3000`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Update assignment error:', err);
    }
  };

  // ─── Parent/Student View ──────────────────────────────────
  if (user?.role === 'STUDENT' || user?.role === 'PARENT') {
    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Transport Info</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user.role === 'PARENT' ? "Your children's transport details" : 'Your bus route information'}
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-72 w-full rounded-xl" />
            ))}
          </div>
        ) : myAssignment.length === 0 ? (
          <motion.div {...fadeInUp} initial="initial" animate="animate" className="text-center py-20">
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center mb-6">
              <div className="absolute inset-0 rounded-full bg-emerald-50 dark:bg-emerald-950/20 animate-pulse" />
              <div className="absolute inset-3 rounded-full bg-emerald-100 dark:bg-emerald-950/40" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/20">
                <Bus className="h-8 w-8 text-white" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No Transport Assigned</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
              Contact the school office to get assigned to a transport route.
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid gap-4 md:grid-cols-2"
          >
            {myAssignment.map((assignment) => {
              const vc = vehicleColors[assignment.vehicleType] || vehicleColors.BUS;

              return (
                <motion.div key={assignment.id} variants={itemVariants}>
                  <Card className="overflow-hidden border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow">
                    {/* Vehicle Type Gradient Header */}
                    <div className={cn('h-28 bg-gradient-to-br relative flex items-end px-5 pb-4', vc.gradient)}>
                      <div className="absolute top-3 right-3">
                        <span className="text-3xl opacity-80">{vehicleIcons[assignment.vehicleType]}</span>
                      </div>
                      <div className="relative z-10">
                        <h3 className="font-bold text-white text-lg drop-shadow-sm">{assignment.routeName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm text-[11px]">
                            {vehicleIcons[assignment.vehicleType]} {vehicleLabels[assignment.vehicleType]}
                          </Badge>
                          <span className="text-xs text-white/80">#{assignment.busNumber}</span>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-5 space-y-4">
                      {/* Driver Info */}
                      <DriverCard
                        name={assignment.driverName}
                        phone={assignment.driverPhone}
                        vehicleType={assignment.vehicleType}
                      />

                      {/* Pickup/Drop */}
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50 shrink-0 mt-0.5">
                            <CircleDot className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Pickup Point</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.pickupPoint}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/50 shrink-0 mt-0.5">
                            <MapPin className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Drop Point</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.dropPoint}</p>
                          </div>
                        </div>
                      </div>

                      {/* Student name for parent */}
                      {user.role === 'PARENT' && assignment.studentName && (
                        <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
                          <div className="flex items-center gap-2">
                            <StudentAvatar name={assignment.studentName} gradient={vc.avatar} />
                            <div>
                              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">Student</p>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.studentName}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Fee */}
                      <div className={cn(
                        'flex items-center justify-between rounded-xl p-3.5 border',
                        'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30',
                        'border-emerald-100 dark:border-emerald-900/50',
                      )}>
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
                            <Navigation className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Fee</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100">₹{assignment.fee?.toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    );
  }

  // ─── Admin/Teacher View ───────────────────────────────────
  const filteredRoutes = routes.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.busNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.driverName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStudents = routes.reduce((a: number, r: any) => a + r.studentCount, 0);
  const totalCapacity = routes.reduce((a: number, r: any) => a + r.capacity, 0);
  const busCount = routes.filter((r: any) => r.vehicleType === 'BUS').length;
  const vanCount = routes.filter((r: any) => r.vehicleType === 'VAN').length;
  const autoCount = routes.filter((r: any) => r.vehicleType === 'AUTO').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Transport Management</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{routes.length} routes • {totalStudents} students assigned</p>
          </div>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="flex gap-2">
            <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50">
                  <Users className="h-4 w-4 mr-2" />
                  Assign Student
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-emerald-500" /> Assign Student to Route</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Route</Label>
                    <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                      <SelectTrigger><SelectValue placeholder="Select route" /></SelectTrigger>
                      <SelectContent>
                        {routes.map((r: any) => (
                          <SelectItem key={r.id} value={r.id}>{r.name} ({r.busNumber})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Student</Label>
                    <Select value={assignForm.studentId} onValueChange={(v) => setAssignForm(f => ({ ...f, studentId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                      <SelectContent>
                        {students.map((s: any) => (
                          <SelectItem key={s.id} value={s.id}>{s.name} ({s.admissionNo})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Pickup Point</Label>
                      <Input value={assignForm.pickupPoint} onChange={(e) => setAssignForm(f => ({ ...f, pickupPoint: e.target.value }))} placeholder="e.g. MG Road" />
                    </div>
                    <div>
                      <Label>Drop Point</Label>
                      <Input value={assignForm.dropPoint} onChange={(e) => setAssignForm(f => ({ ...f, dropPoint: e.target.value }))} placeholder="e.g. School Gate" />
                    </div>
                  </div>
                  <div>
                    <Label>Monthly Fee (₹)</Label>
                    <Input type="number" value={assignForm.fee} onChange={(e) => setAssignForm(f => ({ ...f, fee: e.target.value }))} placeholder="e.g. 1500" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button onClick={assignStudent} disabled={!selectedRoute || !assignForm.studentId || !assignForm.pickupPoint || !assignForm.dropPoint} className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600">
                    Assign
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={routeDialogOpen} onOpenChange={setRouteDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Route
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2"><Route className="h-5 w-5 text-emerald-500" /> Add New Route</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Route Name</Label>
                    <Input value={routeForm.name} onChange={(e) => setRouteForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Route D - Airport Road" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Bus Number</Label>
                      <Input value={routeForm.busNumber} onChange={(e) => setRouteForm(f => ({ ...f, busNumber: e.target.value }))} placeholder="e.g. KA-01-9999" />
                    </div>
                    <div>
                      <Label>Vehicle Type</Label>
                      <Select value={routeForm.vehicleType} onValueChange={(v) => setRouteForm(f => ({ ...f, vehicleType: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BUS">🚌 Bus</SelectItem>
                          <SelectItem value="VAN">🚐 Van</SelectItem>
                          <SelectItem value="AUTO">🛺 Auto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Driver Name</Label>
                      <Input value={routeForm.driverName} onChange={(e) => setRouteForm(f => ({ ...f, driverName: e.target.value }))} placeholder="Driver name" />
                    </div>
                    <div>
                      <Label>Driver Phone</Label>
                      <Input value={routeForm.driverPhone} onChange={(e) => setRouteForm(f => ({ ...f, driverPhone: e.target.value }))} placeholder="+91 98765 43210" />
                    </div>
                  </div>
                  <div>
                    <Label>Capacity</Label>
                    <Input type="number" value={routeForm.capacity} onChange={(e) => setRouteForm(f => ({ ...f, capacity: e.target.value }))} placeholder="40" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button onClick={createRoute} disabled={!routeForm.name || !routeForm.busNumber || !routeForm.driverName} className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600">
                    Create Route
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </motion.div>

      {/* Vehicle Type Stats */}
      {routes.length > 0 && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-xl">
                🚌
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Buses</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{busCount}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/50 text-xl">
                🚐
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Vans</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{vanCount}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950/50 text-xl">
                🛺
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Autos</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{autoCount}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3.5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-950/50 dark:to-teal-950/50">
                <Gauge className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Utilization</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{totalCapacity > 0 ? Math.round((totalStudents / totalCapacity) * 100) : 0}%</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Search */}
      {routes.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by route name, bus number, or driver..."
              className={cn(
                'pl-10 pr-10 h-11 rounded-xl bg-white dark:bg-gray-900',
                'border-gray-200 dark:border-gray-800',
                'focus:border-emerald-300 dark:focus:border-emerald-700 focus:ring-emerald-500/20',
              )}
            />
            {searchTerm && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
              </motion.button>
            )}
          </div>
        </motion.div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredRoutes.length === 0 ? (
        <motion.div {...fadeInUp} initial="initial" animate="animate" className="text-center py-20">
          <div className="relative mx-auto flex h-28 w-28 items-center justify-center mb-6">
            <div className="absolute inset-0 rounded-full bg-emerald-50 dark:bg-emerald-950/20 animate-pulse" />
            <div className="absolute inset-3 rounded-full bg-emerald-100 dark:bg-emerald-950/40" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/20">
              <Bus className="h-8 w-8 text-white" />
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {searchTerm ? 'No Routes Found' : 'No Transport Routes'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
            {searchTerm ? 'Try a different search term like route name or driver name.' : 'Add your first transport route to get started.'}
          </p>
          {user?.role === 'ADMIN' && !searchTerm && (
            <motion.div className="mt-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
              <Button
                onClick={() => setRouteDialogOpen(true)}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Route
              </Button>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredRoutes.map((route: any, idx: number) => {
            const vc = vehicleColors[route.vehicleType] || vehicleColors.BUS;
            const capacityPercent = route.capacity > 0 ? (route.studentCount / route.capacity) * 100 : 0;
            const isExpanded = expandedRoute === route.id;
            const capacityStatus = capacityPercent >= 90 ? 'Critical' : capacityPercent >= 70 ? 'Moderate' : 'Available';

            return (
              <motion.div
                key={route.id}
                variants={itemVariants}
                layout
              >
                <Card className="overflow-hidden border-0 shadow-sm rounded-xl hover:shadow-md transition-all group">
                  {/* Vehicle Type Gradient Header */}
                  <div className={cn('h-24 bg-gradient-to-br relative flex items-end px-5 pb-3', vc.gradient)}>
                    <div className="absolute top-3 right-4 flex items-center gap-2">
                      <span className="text-3xl opacity-80">{vehicleIcons[route.vehicleType]}</span>
                      <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm text-[11px]">
                        {vehicleLabels[route.vehicleType]}
                      </Badge>
                    </div>
                    <div className="relative z-10">
                      <h3 className="font-bold text-white text-base drop-shadow-sm leading-tight">{route.name}</h3>
                      <p className="text-xs text-white/75 mt-0.5">{route.busNumber}</p>
                    </div>
                  </div>

                  <CardContent className="p-5 space-y-4">
                    {/* Driver Info */}
                    <DriverCard
                      name={route.driverName}
                      phone={route.driverPhone}
                      vehicleType={route.vehicleType}
                    />

                    {/* Capacity Gauge */}
                    <div className="flex items-center gap-4">
                      <CapacityArc percentage={capacityPercent} delay={idx * 0.1} />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                              {route.studentCount}/{route.capacity} students
                            </span>
                          </div>
                          <Badge variant="outline" className={cn(
                            'text-[10px] h-5 border',
                            capacityPercent >= 90
                              ? 'border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30'
                              : capacityPercent >= 70
                                ? 'border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30'
                                : 'border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30',
                          )}>
                            {capacityStatus}
                          </Badge>
                        </div>
                        {/* Linear bar as backup visual */}
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(capacityPercent, 100)}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.1 + 0.2 }}
                            className={cn(
                              'h-full rounded-full',
                              capacityPercent >= 90
                                ? 'bg-gradient-to-r from-red-500 to-rose-500'
                                : capacityPercent >= 70
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                  : `bg-gradient-to-r ${vc.gradient}`,
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Expand/Collapse */}
                    <div className="flex items-center justify-between">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedRoute(isExpanded ? null : route.id)}
                        className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 h-8 text-xs"
                      >
                        {isExpanded ? 'Hide Students' : `View ${route.studentCount} Student${route.studentCount !== 1 ? 's' : ''}`}
                        <motion.div
                          animate={{ rotate: isExpanded ? 90 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </motion.div>
                      </Button>
                    </div>

                    {/* Student List */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-2 max-h-56 overflow-y-auto">
                            {route.students.length === 0 ? (
                              <div className="text-center py-4">
                                <Users className="h-6 w-6 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                                <p className="text-sm text-gray-400 dark:text-gray-500">No students assigned</p>
                              </div>
                            ) : (
                              route.students.map((student: any, sIdx: number) => (
                                <motion.div
                                  key={student.id}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: sIdx * 0.05 }}
                                  className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 hover:shadow-sm transition-shadow"
                                >
                                  <StudentAvatar name={student.name} gradient={vc.avatar} />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{student.name}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[11px] text-gray-400 dark:text-gray-500">{student.className}</span>
                                      {student.pickupPoint && (
                                        <>
                                          <span className="text-gray-300 dark:text-gray-600">•</span>
                                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400">{student.pickupPoint}</span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </motion.div>
                              ))
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
