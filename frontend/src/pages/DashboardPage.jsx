import { useQuery } from '@tanstack/react-query';
import { taskAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { formatDate, isOverdue, PRIORITY_CONFIG, STATUS_CONFIG } from '../utils/helpers';
import { Link } from 'react-router-dom';
import {
  RiCheckboxCircleLine, RiTimeLine, RiAlertLine,
  RiFolderLine, RiArrowRightLine,
} from 'react-icons/ri';
import styles from './DashboardPage.module.css';

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className={`card ${styles.statCard}`}>
    <div className={styles.statIcon} style={{ background: bg, color }}>
      <Icon size={20} />
    </div>
    <div>
      <p className={styles.statValue}>{value}</p>
      <p className={styles.statLabel}>{label}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => taskAPI.getDashboard().then((r) => r.data.stats),
  });

  if (isLoading) return (
    <div className={styles.loading}>
      <div className="spinner" style={{ width: 32, height: 32, borderTopColor: 'var(--accent)' }} />
    </div>
  );

  const stats = data || {};

  return (
    <div className="fade-in">
      <div className={styles.header}>
        <div>
          <h1 className={styles.greeting}>Good day, {user?.name?.split(' ')[0]} 👋</h1>
          <p className={styles.sub}>Here's what's on your plate today</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        <StatCard icon={RiFolderLine} label="Projects" value={stats.totalProjects ?? 0} color="#7c6af7" bg="rgba(124,106,247,0.15)" />
        <StatCard icon={RiCheckboxCircleLine} label="Tasks Done" value={stats.tasksByStatus?.done ?? 0} color="#22c55e" bg="rgba(34,197,94,0.12)" />
        <StatCard icon={RiTimeLine} label="In Progress" value={stats.tasksByStatus?.['in-progress'] ?? 0} color="#3b82f6" bg="rgba(59,130,246,0.12)" />
        <StatCard icon={RiAlertLine} label="Overdue" value={stats.overdue ?? 0} color="#ef4444" bg="rgba(239,68,68,0.12)" />
      </div>

      {/* Status breakdown */}
      <div className={styles.grid2}>
        <div className="card">
          <h2 className={styles.sectionTitle}>Task Status</h2>
          <div className={styles.statusList}>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const count = stats.tasksByStatus?.[key] ?? 0;
              const total = stats.totalTasks || 1;
              return (
                <div key={key} className={styles.statusRow}>
                  <div className={styles.statusInfo}>
                    <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                    <span className={styles.statusCount}>{count}</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${(count / total) * 100}%`, background: cfg.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming tasks */}
        <div className="card">
          <div className={styles.cardHeader}>
            <h2 className={styles.sectionTitle}>Upcoming Tasks</h2>
            <Link to="/projects" className={styles.seeAll}>See all <RiArrowRightLine size={14} /></Link>
          </div>
          {stats.upcomingTasks?.length ? (
            <div className={styles.taskList}>
              {stats.upcomingTasks.map((task) => (
                <div key={task._id} className={styles.taskRow}>
                  <div className={styles.taskInfo}>
                    <span
                      className="badge"
                      style={{
                        background: PRIORITY_CONFIG[task.priority]?.bg,
                        color: PRIORITY_CONFIG[task.priority]?.color,
                      }}
                    >
                      {task.priority}
                    </span>
                    <span className={styles.taskTitle}>{task.title}</span>
                  </div>
                  <div className={styles.taskMeta}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {task.project?.name}
                    </span>
                    <span
                      className={styles.dueDate}
                      style={{ color: isOverdue(task.dueDate, task.status) ? 'var(--danger)' : 'var(--text-muted)' }}
                    >
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <RiCheckboxCircleLine size={32} />
              <p>No upcoming tasks</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
