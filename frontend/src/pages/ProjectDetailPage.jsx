import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectAPI, taskAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';
import {
  formatDate, formatRelative, isOverdue, isDueSoon,
  PRIORITY_CONFIG, STATUS_CONFIG, getApiError,
} from '../utils/helpers';
import toast from 'react-hot-toast';
import {
  RiAddLine, RiDeleteBinLine, RiEditLine, RiUserAddLine,
  RiMoreLine, RiCheckLine, RiArrowLeftLine, RiSettings3Line,
} from 'react-icons/ri';
import styles from './ProjectDetailPage.module.css';

// ---- Task Card ----
function TaskCard({ task, onEdit, onDelete, isAdmin }) {
  const priorityCfg = PRIORITY_CONFIG[task.priority];
  const statusCfg = STATUS_CONFIG[task.status];
  const overdue = isOverdue(task.dueDate, task.status);
  const soon = isDueSoon(task.dueDate, task.status);

  return (
    <div className={`card ${styles.taskCard}`}>
      <div className={styles.taskTop}>
        <span className="badge" style={{ background: priorityCfg.bg, color: priorityCfg.color }}>
          {priorityCfg.label}
        </span>
        <span className="badge" style={{ background: statusCfg.bg, color: statusCfg.color }}>
          {statusCfg.label}
        </span>
      </div>
      <h4 className={styles.taskTitle}>{task.title}</h4>
      {task.description && <p className={styles.taskDesc}>{task.description}</p>}
      <div className={styles.taskFooter}>
        {task.assignedTo ? (
          <div className={styles.assignee}>
            <img
              src={task.assignedTo.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${task.assignedTo.name}`}
              alt={task.assignedTo.name}
              className="avatar"
              width={22} height={22}
              title={task.assignedTo.name}
            />
            <span>{task.assignedTo.name}</span>
          </div>
        ) : <span className={styles.unassigned}>Unassigned</span>}
        {task.dueDate && (
          <span
            className={styles.due}
            style={{ color: overdue ? 'var(--danger)' : soon ? 'var(--warning)' : 'var(--text-muted)' }}
          >
            {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
          </span>
        )}
      </div>
      <div className={styles.taskActions}>
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
          <RiEditLine size={13} /> Edit
        </button>
        {isAdmin && (
          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => onDelete(task._id)}>
            <RiDeleteBinLine size={13} />
          </button>
        )}
      </div>
    </div>
  );
}

// ---- Task Modal ----
function TaskModal({ task, project, onClose }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const isEdit = !!task;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    assignedTo: task?.assignedTo?._id || '',
    dueDate: task?.dueDate ? task.dueDate.substring(0, 10) : '',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (data) =>
      isEdit ? taskAPI.update(task._id, data) : taskAPI.create(project._id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks', project._id] });
      toast.success(isEdit ? 'Task updated!' : 'Task created!');
      onClose();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const handleSubmit = (e) => { e.preventDefault(); mutate(form); };

  const allMembers = [
    { user: project.owner, role: 'admin' },
    ...project.members.filter((m) => m.user._id !== project.owner._id),
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Task title" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select className="input" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                  <option value="">Unassigned</option>
                  {allMembers.map((m) => (
                    <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isPending}>
                {isPending ? <span className="spinner" /> : isEdit ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ---- Add Member Modal ----
function AddMemberModal({ project, onClose }) {
  const qc = useQueryClient();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');

  const { mutate, isPending } = useMutation({
    mutationFn: () => projectAPI.addMember(project._id, { email, role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', project._id] });
      toast.success('Member added!');
      onClose();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>Add Member</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@example.com" required />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={isPending || !email} onClick={() => mutate()}>
              {isPending ? <span className="spinner" /> : 'Add Member'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Main Page ----
export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState('board');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const { data: project, isLoading: pLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectAPI.getOne(id).then((r) => r.data.project),
  });

  const { data: tasks = [], isLoading: tLoading } = useQuery({
    queryKey: ['tasks', id, filterStatus],
    queryFn: () => taskAPI.getAll(id, filterStatus ? { status: filterStatus } : {}).then((r) => r.data.tasks),
    enabled: !!id,
  });

  const deleteTask = useMutation({
    mutationFn: taskAPI.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks', id] }); toast.success('Task deleted'); },
    onError: (err) => toast.error(getApiError(err)),
  });

  const deleteProject = useMutation({
    mutationFn: () => projectAPI.delete(id),
    onSuccess: () => { navigate('/projects'); toast.success('Project deleted'); qc.invalidateQueries({ queryKey: ['projects'] }); },
    onError: (err) => toast.error(getApiError(err)),
  });

  const removeMember = useMutation({
    mutationFn: (userId) => projectAPI.removeMember(id, userId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', id] }); toast.success('Member removed'); },
    onError: (err) => toast.error(getApiError(err)),
  });

  if (pLoading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
      <div className="spinner" style={{ width: 32, height: 32, borderTopColor: 'var(--accent)' }} />
    </div>
  );

  if (!project) return <div className="empty-state"><p>Project not found</p></div>;

  const isAdmin = project.isAdmin
    ? project.isAdmin(user._id)
    : project.owner._id === user._id ||
      project.members.some((m) => m.user._id === user._id && m.role === 'admin');

  const statusGroups = Object.keys(STATUS_CONFIG).reduce((acc, k) => {
    acc[k] = tasks.filter((t) => t.status === k);
    return acc;
  }, {});

  return (
    <div className="fade-in">
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
            <RiArrowLeftLine size={16} /> Back
          </button>
          <div className={styles.projectDot} style={{ background: project.color }} />
          <div>
            <h1 className={styles.projectName}>{project.name}</h1>
            {project.description && <p className={styles.desc}>{project.description}</p>}
          </div>
        </div>
        <div className={styles.headerActions}>
          {isAdmin && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddMember(true)}>
                <RiUserAddLine size={15} /> Add Member
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => {
                if (confirm('Delete this project? All tasks will be lost.')) deleteProject.mutate();
              }} style={{ color: 'var(--danger)' }}>
                <RiDeleteBinLine size={15} />
              </button>
            </>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => { setEditingTask(null); setShowTaskModal(true); }}>
            <RiAddLine size={16} /> New Task
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {['board', 'list', 'team'].map((tab) => (
          <button
            key={tab}
            className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Board View */}
      {activeTab === 'board' && (
        <div className={styles.board}>
          {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
            <div key={status} className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.columnTitle}>
                  <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                  <span className={styles.columnCount}>{statusGroups[status]?.length || 0}</span>
                </div>
              </div>
              <div className={styles.columnBody}>
                {statusGroups[status]?.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    isAdmin={isAdmin}
                    onEdit={(t) => { setEditingTask(t); setShowTaskModal(true); }}
                    onDelete={(tid) => {
                      if (confirm('Delete this task?')) deleteTask.mutate(tid);
                    }}
                  />
                ))}
                {!statusGroups[status]?.length && (
                  <div className={styles.emptyCol}>No tasks</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {activeTab === 'list' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className={styles.listHeader}>
            <select className="input" style={{ width: 160 }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Task</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id} className={styles.tableRow}>
                  <td>
                    <span className={styles.taskTitleCell} onClick={() => { setEditingTask(task); setShowTaskModal(true); }}>
                      {task.title}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{ background: STATUS_CONFIG[task.status]?.bg, color: STATUS_CONFIG[task.status]?.color }}>
                      {STATUS_CONFIG[task.status]?.label}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{ background: PRIORITY_CONFIG[task.priority]?.bg, color: PRIORITY_CONFIG[task.priority]?.color }}>
                      {PRIORITY_CONFIG[task.priority]?.label}
                    </span>
                  </td>
                  <td>
                    {task.assignedTo ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <img src={task.assignedTo.avatar} alt="" className="avatar" width={22} height={22} />
                        <span style={{ fontSize: '0.85rem' }}>{task.assignedTo.name}</span>
                      </div>
                    ) : <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>—</span>}
                  </td>
                  <td>
                    <span style={{
                      fontSize: '0.83rem',
                      color: isOverdue(task.dueDate, task.status) ? 'var(--danger)' : 'var(--text-muted)',
                    }}>
                      {formatDate(task.dueDate)}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}
                        onClick={() => { if (confirm('Delete?')) deleteTask.mutate(task._id); }}>
                        <RiDeleteBinLine size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!tasks.length && (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <p>No tasks found</p>
            </div>
          )}
        </div>
      )}

      {/* Team View */}
      {activeTab === 'team' && (
        <div className={styles.teamGrid}>
          {[{ user: project.owner, role: 'owner' }, ...project.members.filter((m) => m.user._id !== project.owner._id)].map((m, i) => (
            <div key={m.user._id || i} className={`card ${styles.memberCard}`}>
              <img
                src={m.user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${m.user.name}`}
                alt={m.user.name}
                className="avatar"
                width={52} height={52}
              />
              <div className={styles.memberInfo}>
                <p className={styles.memberName}>{m.user.name}</p>
                <p className={styles.memberEmail}>{m.user.email}</p>
                <span className="badge" style={{ marginTop: 4, background: m.role === 'admin' || m.role === 'owner' ? 'rgba(124,106,247,0.15)' : 'var(--bg-input)', color: m.role !== 'member' ? 'var(--accent-bright)' : 'var(--text-muted)' }}>
                  {m.role}
                </span>
              </div>
              {isAdmin && m.role !== 'owner' && project.owner._id !== m.user._id && (
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)', marginTop: 'auto' }}
                  onClick={() => { if (confirm('Remove member?')) removeMember.mutate(m.user._id); }}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {showTaskModal && (
        <TaskModal
          task={editingTask}
          project={project}
          onClose={() => { setShowTaskModal(false); setEditingTask(null); }}
        />
      )}
      {showAddMember && <AddMemberModal project={project} onClose={() => setShowAddMember(false)} />}
    </div>
  );
}
