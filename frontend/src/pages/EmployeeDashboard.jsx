import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const EmployeeDashboard = ({ onNavigate }) => {
  const { user, token, logout } = useAuth();
  
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchTasks = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${API_BASE_URL}/users/${user.id}/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch tasks.');
      setTasks(data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to retrieve your task records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchTasks();
    }
  }, [user]);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingTaskId(taskId);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update task status.');

      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === taskId ? { ...task, status: newStatus } : task
        )
      );
      setSuccessMsg('Task status transitioned successfully!');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleLogout = () => {
    logout();
    onNavigate('login');
  };

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    
    const query = searchQuery.toLowerCase();
    const matchesKeyword = 
      task.title.toLowerCase().includes(query) || 
      (task.description ? task.description.toLowerCase().includes(query) : false);

    return matchesStatus && matchesKeyword;
  });

  const totalCount = tasks.length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <div className="dashboard-grid">
      
      <aside className="sidebar">
        <div>
          <div className="brand-section">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="20" height="20" rx="6" fill="var(--primary)" fillOpacity="0.15" stroke="var(--primary)" strokeWidth="1.5" strokeOpacity="0.3" />
              <path d="M8 12L11 15L16 10" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="brand-name">Tracker</span>
          </div>

          <div style={{ margin: '20px 0', paddingBottom: 20, borderBottom: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Logged in as:</p>
            <p style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem', marginTop: 4 }}>{user?.name}</p>
            <span className="badge badge-in_progress" style={{ fontSize: '0.65rem', marginTop: 6 }}>Employee</span>
          </div>
        </div>

        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%' }}>
          Sign Out
        </button>
      </aside>

      <main className="main-content">
        <header style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>My Tasks</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: 4 }}>
            Review, organize, and update status of your assigned workloads.
          </p>
        </header>

        <section className="metrics-row">
          <div className="glass-panel metric-card">
            <div className="metric-header">ASSIGNED TASKS</div>
            <div className="metric-value">{totalCount}</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-header">PENDING</div>
            <div className="metric-value" style={{ color: 'var(--warning)' }}>{pendingCount}</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-header">IN PROGRESS</div>
            <div className="metric-value" style={{ color: 'var(--primary)' }}>{inProgressCount}</div>
          </div>
          <div className="glass-panel metric-card">
            <div className="metric-header">COMPLETED</div>
            <div className="metric-value" style={{ color: 'var(--success)' }}>{completedCount}</div>
          </div>
        </section>

        {errorMsg && (
          <div className="alert-banner alert-danger">
            <span>⚠️</span>
            <span style={{ flex: 1 }}>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="alert-banner alert-success">
            <span>✅</span>
            <span style={{ flex: 1 }}>{successMsg}</span>
          </div>
        )}

        <section className="glass-panel" style={{ padding: 20, marginBottom: 30, display: 'flex', gap: 15, flexWrap: 'wrap', alignItems: 'center' }}>
          
          <div style={{ flex: 1, minWidth: 200 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by keywords inside title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'pending', 'in_progress', 'completed'].map((tab) => (
              <button
                key={tab}
                className={`btn ${statusFilter === tab ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                onClick={() => setStatusFilter(tab)}
              >
                {tab.replace('_', ' ')}
              </button>
            ))}
          </div>

        </section>

        <section className="glass-panel" style={{ overflow: 'hidden' }}>
          {loading ? (
            <div className="flex-center" style={{ padding: 60, gap: 12 }}>
              <div className="spinner"></div>
              <p style={{ color: 'var(--text-muted)' }}>Retrieving your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '1.25rem', marginBottom: 8 }}>No tasks assigned</p>
              <p style={{ fontSize: '0.9rem' }}>You are completely caught up! Enjoy your day.</p>
            </div>
          ) : (
            <div className="custom-table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Title & Description</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th style={{ textAlign: 'right' }}>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td style={{ fontWeight: 600, width: '45%' }}>
                        <div>{task.title}</div>
                        {task.description && (
                          <div style={{ fontWeight: 400, fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.4 }}>
                            {task.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${task.status}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {task.due_date ? new Date(task.due_date).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'short', day: 'numeric'
                        }) : (
                          <span style={{ color: 'var(--text-muted)' }}>None</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                          
                          {updatingTaskId === task.id ? (
                            <div className="spinner" style={{ width: 18, height: 18, marginRight: 10 }}></div>
                          ) : (
                            <>
                              {task.status !== 'pending' && (
                                <button
                                  className="btn btn-secondary"
                                  style={{ fontSize: '0.75rem', padding: '5px 10px', borderColor: 'var(--warning-glow)', color: 'var(--warning)' }}
                                  onClick={() => handleStatusChange(task.id, 'pending')}
                                >
                                  Pending
                                </button>
                              )}
                              {task.status !== 'in_progress' && (
                                <button
                                  className="btn btn-secondary"
                                  style={{ fontSize: '0.75rem', padding: '5px 10px', borderColor: 'var(--primary-glow)', color: 'var(--primary)' }}
                                  onClick={() => handleStatusChange(task.id, 'in_progress')}
                                >
                                  In Progress
                                </button>
                              )}
                              {task.status !== 'completed' && (
                                <button
                                  className="btn btn-secondary"
                                  style={{ fontSize: '0.75rem', padding: '5px 10px', borderColor: 'var(--success-glow)', color: 'var(--success)' }}
                                  onClick={() => handleStatusChange(task.id, 'completed')}
                                >
                                  Done
                                </button>
                              )}
                            </>
                          )}

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>

    </div>
  );
};

export default EmployeeDashboard;
