/**
 * Audit logging system for tracking important actions
 * Stores audit logs in memory with rotation
 */

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

// In-memory storage (in production, use database)
const logs: AuditLog[] = [];
const MAX_LOGS = 10000;

// Clean up old logs if exceeding max
function trimLogs() {
  if (logs.length > MAX_LOGS) {
    logs.splice(0, logs.length - MAX_LOGS);
  }
}

export type AuditAction =
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'PASSWORD_CHANGE'
  | 'PASSWORD_RESET_REQUEST'
  | 'PASSWORD_RESET_COMPLETE'
  | 'STUDENT_CREATE'
  | 'STUDENT_UPDATE'
  | 'STUDENT_DELETE'
  | 'ATTENDANCE_MARK'
  | 'EXAM_CREATE'
  | 'MARKS_ENTRY'
  | 'FEE_MARK_PAID'
  | 'FEE_STRUCTURE_CREATE'
  | 'NOTICE_CREATE'
  | 'NOTICE_UPDATE'
  | 'NOTICE_DELETE'
  | 'HOMEWORK_CREATE'
  | 'HOMEWORK_UPDATE'
  | 'LEAVE_APPROVE'
  | 'LEAVE_REJECT'
  | 'LEAVE_CREATE'
  | 'ROUTE_CREATE'
  | 'ROUTE_ASSIGN'
  | 'BOOK_ADD'
  | 'BOOK_ISSUE'
  | 'BOOK_RETURN'
  | 'EVENT_CREATE'
  | 'USER_UPDATE'
  | 'USER_DEACTIVATE';

/**
 * Log an audit event
 */
export function logAudit(params: {
  userId: string;
  userName: string;
  userRole: string;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  details?: string;
  request?: Request;
}): AuditLog {
  const log: AuditLog = {
    id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: params.userId,
    userName: params.userName,
    userRole: params.userRole,
    action: params.action,
    resource: params.resource,
    resourceId: params.resourceId,
    details: params.details,
    ipAddress: params.request?.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
              params.request?.headers.get('x-real-ip') ||
              undefined,
    userAgent: params.request?.headers.get('user-agent')?.slice(0, 200) || undefined,
    timestamp: new Date(),
  };

  logs.push(log);
  trimLogs();
  return log;
}

/**
 * Get audit logs with optional filtering
 */
export function getAuditLogs(filters?: {
  userId?: string;
  action?: AuditAction;
  resource?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}): { logs: AuditLog[]; total: number } {
  let filtered = [...logs];

  if (filters?.userId) {
    filtered = filtered.filter(l => l.userId === filters.userId);
  }
  if (filters?.action) {
    filtered = filtered.filter(l => l.action === filters.action);
  }
  if (filters?.resource) {
    filtered = filtered.filter(l => l.resource === filters.resource);
  }
  if (filters?.startDate) {
    filtered = filtered.filter(l => l.timestamp >= filters.startDate!);
  }
  if (filters?.endDate) {
    filtered = filtered.filter(l => l.timestamp <= filters.endDate!);
  }

  // Sort by timestamp descending
  filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const total = filtered.length;
  const offset = filters?.offset ?? 0;
  const limit = filters?.limit ?? 50;
  const paginated = filtered.slice(offset, offset + limit);

  return { logs: paginated, total };
}

/**
 * Get audit statistics
 */
export function getAuditStats(): {
  totalLogs: number;
  todayLogs: number;
  actionBreakdown: Record<string, number>;
  recentActivity: AuditLog[];
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayLogs = logs.filter(l => l.timestamp >= today);
  const actionBreakdown: Record<string, number> = {};
  for (const log of logs) {
    actionBreakdown[log.action] = (actionBreakdown[log.action] || 0) + 1;
  }

  return {
    totalLogs: logs.length,
    todayLogs: todayLogs.length,
    actionBreakdown,
    recentActivity: logs.slice(-10).reverse(),
  };
}
