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
  IndianRupee,
  ChevronRight,
  Search,
  X,
  AlertCircle,
  Route,
  CircleDot,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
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

const routeColors = [
  { bg: 'from-emerald-500 to-teal-500', light: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700', ring: 'ring-emerald-500/20' },
  { bg: 'from-teal-500 to-cyan-500', light: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', badge: 'bg-teal-100 text-teal-700', ring: 'ring-teal-500/20' },
  { bg: 'from-amber-500 to-orange-500', light: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700', ring: 'ring-amber-500/20' },
];

const vehicleIcons: Record<string, string> = {
  BUS: '🚌',
  VAN: '🚐',
  AUTO: '🛺',
};

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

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

      {/* Loading Skeletons */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
            <Bus className="h-6 w-6 text-gray-300 dark:text-gray-600" />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">No Transport Assigned</p>
        </div>
      ) : myAssignment.length === 0 ? (
          <motion.div {...fadeInUp} initial="initial" animate="animate" className="text-center py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
              <Bus className="h-10 w-10 text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No Transport Assigned</h3>
            <p className="text-gray-500 dark:text-gray-400">Contact the school office to add a transport route.</p>
          </motion.div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myAssignment.map((assignment, idx) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden border-0 shadow-sm rounded-xl">
                  <div className={cn('h-2 bg-gradient-to-r', routeColors[idx % 3].bg)} />
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg">{assignment.routeName}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={cn('border-0', routeColors[idx % 3].badge)}>
                            {vehicleIcons[assignment.vehicleType]} {assignment.vehicleType}
                          </Badge>
                          <span className="text-sm text-gray-500 dark:text-gray-400">#{assignment.busNumber}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl">{vehicleIcons[assignment.vehicleType]}</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/50">
                          <User className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Driver</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.driverName}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/50">
                          <Phone className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Contact</p>
                          <a href={`tel:${assignment.driverPhone}`} className="text-sm font-medium text-teal-600 dark:text-teal-400 hover:underline">{assignment.driverPhone}</a>
                        </div>
                      </div>

                      <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <CircleDot className="h-4 w-4 text-emerald-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Pickup Point</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.pickupPoint}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-rose-500" />
                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Drop Point</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.dropPoint}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {user.role === 'PARENT' && assignment.studentName && (
                      <div className="border-t border-gray-100 dark:border-gray-800 pt-3">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Student</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{assignment.studentName}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Fee</span>
                      <span className="font-bold text-gray-900 dark:text-gray-100">₹{assignment.fee?.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── Admin/Teacher View ───────────────────────────────────
  const filteredRoutes = routes.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.busNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <p className="text-sm text-gray-500 dark:text-gray-400">{routes.length} active routes • {routes.reduce((a: number, r: any) => a + r.studentCount, 0)} students assigned</p>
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

      {/* Search */}
      {routes.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search routes..."
              className="pl-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredRoutes.length === 0 ? (
        <motion.div {...fadeInUp} initial="initial" animate="animate" className="text-center py-20">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
            <Bus className="h-10 w-10 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">
            {searchTerm ? 'No routes found' : 'No Transport Routes'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {searchTerm ? 'Try a different search term' : 'Add your first transport route to get started.'}
          </p>
        </motion.div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {filteredRoutes.map((route: any, idx: number) => {
              const color = routeColors[idx % 3];
              const capacityPercent = (route.studentCount / route.capacity) * 100;
              const isExpanded = expandedRoute === route.id;

              return (
                <motion.div
                  key={route.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.08 }}
                  layout
                >
                  <Card className="overflow-hidden border-0 shadow-sm rounded-xl hover:shadow-md transition-shadow">
                    <div className={cn('h-2 bg-gradient-to-r', color.bg)} />
                    <CardContent className="p-5 space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{vehicleIcons[route.vehicleType]}</span>
                            <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{route.name}</h3>
                          </div>
                          <Badge className={cn('mt-2 border-0', color.badge)}>{route.busNumber}</Badge>
                        </div>
                      </div>

                      {/* Driver Info */}
                      <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-400 text-white text-sm font-bold">
                          {route.driverName.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{route.driverName}</p>
                          <a href={`tel:${route.driverPhone}`} className="text-xs text-teal-600 dark:text-teal-400 hover:underline">{route.driverPhone}</a>
                        </div>
                      </div>

                      {/* Capacity Gauge */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Capacity</span>
                          <span className={cn('font-semibold', capacityPercent >= 90 ? 'text-red-600' : capacityPercent >= 70 ? 'text-amber-600' : color.text)}>
                            {route.studentCount}/{route.capacity}
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(capacityPercent, 100)}%` }}
                            transition={{ duration: 0.8, delay: idx * 0.1 }}
                            className={cn(
                              'h-full rounded-full',
                              capacityPercent >= 90 ? 'bg-gradient-to-r from-red-500 to-rose-500' : capacityPercent >= 70 ? 'bg-gradient-to-r from-amber-500 to-orange-500' : `bg-gradient-to-r ${color.bg}`
                            )}
                          />
                        </div>
                      </div>

                      {/* Student Count & Toggle */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">{route.studentCount} student{route.studentCount !== 1 ? 's' : ''}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedRoute(isExpanded ? null : route.id)}
                          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                        >
                          {isExpanded ? 'Hide' : 'View'}
                          <ChevronRight className={cn('h-4 w-4 ml-1 transition-transform', isExpanded && 'rotate-90')} />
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
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-2 max-h-48 overflow-y-auto">
                              {route.students.length === 0 ? (
                                <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-2">No students assigned</p>
                              ) : (
                                route.students.map((student: any, sIdx: number) => (
                                  <motion.div
                                    key={student.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: sIdx * 0.05 }}
                                    className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-900"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className={cn('flex h-7 w-7 items-center justify-center rounded-full text-white text-[10px] font-bold bg-gradient-to-br', color.bg)}>
                                        {student.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{student.name}</p>
                                        <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{student.className} • {student.pickupPoint}</p>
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
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
