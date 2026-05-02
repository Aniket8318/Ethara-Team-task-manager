import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { projectAPI } from '../api/services';
import { formatDate, PROJECT_COLORS, getApiError } from '../utils/helpers';
import toast from 'react-hot-toast';
import {
  RiAddLine, RiFolderLine, RiArrowRightLine, RiCheckLine,
} from 'react-icons/ri';
import styles from './ProjectsPage.module.css';

const STATUS_COLORS = {
  active: { color: '#22c55e', label: 'Active' },
  completed: { color: '#7c6af7', label: 'Completed' },
  'on-hold': { color: '#f59e0b', label: 'On Hold' },
  archived: { color: '#64748b', label: 'Archived' },
};

function CreateProjectModal({ onClose }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', description: '', dueDate: '', color: PROJECT_COLORS[0] });
  const { mutate, isPending } = useMutation({
    mutationFn: (data) => projectAPI.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created!');
      onClose();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>New Project</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Project Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="My Awesome Project" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this project about?" />
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Color</label>
              <div className={styles.colorPicker}>
                {PROJECT_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    className={styles.colorSwatch}
                    style={{ background: c, outline: form.color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                    onClick={() => setForm({ ...form, color: c })}
                  >
                    {form.color === c && <RiCheckLine size={12} color="#fff" />}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isPending}>
                {isPending ? <span className="spinner" /> : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project }) {
  const total = project.taskStats?.total || 0;
  const done = project.taskStats?.done || 0;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const statusCfg = STATUS_COLORS[project.status] || STATUS_COLORS.active;

  return (
    <Link to={`/projects/${project._id}`} className={`card ${styles.projectCard}`}>
      <div className={styles.projectHeader}>
        <div className={styles.projectDot} style={{ background: project.color }} />
        <span className="badge" style={{ background: `${statusCfg.color}15`, color: statusCfg.color }}>
          {statusCfg.label}
        </span>
      </div>
      <h3 className={styles.projectName}>{project.name}</h3>
      {project.description && <p className={styles.projectDesc}>{project.description}</p>}

      <div className={styles.projectFooter}>
        <div className={styles.members}>
          {project.members.slice(0, 4).map((m) => (
            <img
              key={m._id}
              src={m.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${m.user?.name}`}
              alt={m.user?.name}
              className={`avatar ${styles.memberAvatar}`}
              title={m.user?.name}
              width={26} height={26}
            />
          ))}
          {project.members.length > 4 && (
            <div className={`avatar ${styles.memberAvatar} ${styles.moreMembers}`}>
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <div className={styles.taskCount}>
          <RiCheckLine size={13} />
          {done}/{total}
        </div>
      </div>

      <div className={styles.progressWrap}>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${pct}%`, background: project.color }} />
        </div>
        <span className={styles.pct}>{pct}%</span>
      </div>

      {project.dueDate && (
        <p className={styles.dueDate}>Due {formatDate(project.dueDate)}</p>
      )}

      <div className={styles.cardArrow}><RiArrowRightLine size={16} /></div>
    </Link>
  );
}

export default function ProjectsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectAPI.getAll().then((r) => r.data.projects),
  });

  return (
    <div className="fade-in">
      <div className={styles.header}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Projects</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.9rem' }}>
            {data?.length || 0} project{data?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <RiAddLine size={18} /> New Project
        </button>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 32, height: 32, borderTopColor: 'var(--accent)' }} />
        </div>
      ) : !data?.length ? (
        <div className="empty-state">
          <RiFolderLine size={48} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <RiAddLine size={16} /> Create Project
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {data.map((p) => <ProjectCard key={p._id} project={p} />)}
        </div>
      )}

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
