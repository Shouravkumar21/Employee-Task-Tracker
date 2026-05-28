import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const AdminDashboard = ({ onNavigate }) => {
  const { token, logout, user } = useAuth();
  
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeView, setActiveView] = useState('tasks');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('pending');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const empRes = await fetch(`${API_BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const empData = await empRes.json();
      if (!empRes.ok) throw new Error(empData.message || 'Failed to fetch employees.');
      setEmployees(empData);

      let tasksUrl = `${API_BASE_URL}/tasks`;
      const urlParams = [];
      if (statusFilter !== 'all') {
        urlParams.push(`status=${statusFilter}`);
      }
      if (urlParams.length > 0) {
        tasksUrl += `?${urlParams.join('&')}`;
      }

      const tasksRes = await fetch(tasksUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const tasksData = await tasksRes.json();
      if (!tasksRes.ok) throw new Error(tasksData.message || 'Failed to fetch tasks.');
      setTasks(tasksData);

    } catch (err) {
      setErrorMsg(err.message || 'An error occurred while loading data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description: description || null,
          assigned_to: assignedTo ? parseInt(assignedTo, 10) : null,
          due_date: dueDate || null
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to create task.');

      setSuccessMsg('Task created successfully!');
      setIsCreateOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditOpen = (task) => {
    setSelectedTask(task);
    setTitle(task.title);
    setDescription(task.description || '');
    setAssignedTo(task.assigned_to || '');
    const formattedDate = task.due_date ? task.due_date.substring(0, 10) : '';
    setDueDate(formattedDate);
    setStatus(task.status);
    setIsEditOpen(true);
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${selectedTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          assigned_to: assignedTo ? parseInt(assignedTo, 10) : null,
          due_date: dueDate || null,
          status
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update task.');

      setSuccessMsg('Task updated successfully!');
      setIsEditOpen(false);
      resetForm();
      fetchData();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAssignedTo('');
    setDueDate('');
    setStatus('pending');
    setSelectedTask(null);
  };

  const handleLogout = () => {
    logout();
    onNavigate('login');
  };

  const filteredTasks = tasks.filter(task => {
    const query = searchQuery.toLowerCase();
    const matchTitle = task.title.toLowerCase().includes(query);
    const matchDesc = task.description ? task.description.toLowerCase().includes(query) : false;
    const matchEmployee = task.assigned_to_name ? task.assigned_to_name.toLowerCase().includes(query) : false;
    return matchTitle || matchDesc || matchEmployee;
  });

  const kpiTotal = tasks.length;
  const kpiPending = tasks.filter(t => t.status === 'pending').length;
  const kpiProgress = tasks.filter(t => t.status === 'in_progress').length;
  const kpiCompleted = tasks.filter(t => t.status === 'completed').length;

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
            <span className="badge badge-completed" style={{ fontSize: '0.65rem', marginTop: 6 }}>Admin</span>
          </div>

          <div style={{ marginTop: 25, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button 
              className={`btn ${activeView === 'tasks' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.9rem', padding: '10px 14px' }}
              onClick={() => setActiveView('tasks')}
            >
              📋 Tasks List
            </button>
            <button 
              className={`btn ${activeView === 'employees' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ justifyContent: 'flex-start', width: '100%', fontSize: '0.9rem', padding: '10px 14px' }}
              onClick={() => setActiveView('employees')}
            >
              👥 Employees Directory
            </button>
          </div>
        </div>

        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%' }}>
          Sign Out
        </button>
      </aside>

      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>
              {activeView === 'tasks' ? 'Admin Dashboard' : 'Employees Directory'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: 4 }}>
              {activeView === 'tasks' 
                ? 'Overview of organizational assignments and task tracking operations.'
                : 'Direct index directory of registered employee accounts.'}
            </p>
          </div>
          {activeView === 'tasks' && (
            <button className="btn btn-primary" onClick={() => { resetForm(); setIsCreateOpen(true); }}>
              <span>+</span> Assign New Task
            </button>
          )}
        </header>

        {activeView === 'tasks' ? (
          <>
            <section className="metrics-row">
              <div className="glass-panel metric-card">
                <div className="metric-header">TOTAL TASKS</div>
                <div className="metric-value">{kpiTotal}</div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-header">PENDING</div>
                <div className="metric-value" style={{ color: 'var(--warning)' }}>{kpiPending}</div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-header">IN PROGRESS</div>
                <div className="metric-value" style={{ color: 'var(--primary)' }}>{kpiProgress}</div>
              </div>
              <div className="glass-panel metric-card">
                <div className="metric-header">COMPLETED</div>
                <div className="metric-value" style={{ color: 'var(--success)' }}>{kpiCompleted}</div>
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
                  placeholder="Search by task title, description or employee..."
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
                  <p style={{ color: 'var(--text-muted)' }}>Retrieving task records...</p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p style={{ fontSize: '1.25rem', marginBottom: 8 }}>No tasks found</p>
                  <p style={{ fontSize: '0.9rem' }}>Try adjusting your search keywords or create a new assignment.</p>
                </div>
              ) : (
                <div className="custom-table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Assigned To</th>
                        <th>Status</th>
                        <th>Due Date</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTasks.map((task) => (
                        <tr key={task.id}>
                          <td style={{ fontWeight: 600 }}>
                            <div>{task.title}</div>
                            {task.description && (
                              <div style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {task.description}
                              </div>
                            )}
                          </td>
                          <td>
                            {task.assigned_to_name ? (
                              <div>
                                <div style={{ fontWeight: 500 }}>{task.assigned_to_name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{task.assigned_to_email}</div>
                              </div>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Unassigned</span>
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
                            <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }} onClick={() => handleEditOpen(task)}>
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="glass-panel" style={{ overflow: 'hidden' }}>
            {loading ? (
              <div className="flex-center" style={{ padding: 60, gap: 12 }}>
                <div className="spinner"></div>
                <p style={{ color: 'var(--text-muted)' }}>Retrieving employee records...</p>
              </div>
            ) : employees.length === 0 ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '1.25rem', marginBottom: 8 }}>No registered employees</p>
                <p style={{ fontSize: '0.9rem' }}>Employees will appear here once they register via the API.</p>
              </div>
            ) : (
              <div className="custom-table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Employee Name</th>
                      <th>Email Address</th>
                      <th>Registration Date</th>
                      <th style={{ textAlign: 'right' }}>Active Tasks Assigned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => {
                      const empTasksCount = tasks.filter(t => t.assigned_to === emp.id).length;
                      return (
                        <tr key={emp.id}>
                          <td style={{ fontWeight: 600 }}>{emp.name}</td>
                          <td>{emp.email}</td>
                          <td>
                            {emp.created_at ? new Date(emp.created_at).toLocaleDateString(undefined, {
                              year: 'numeric', month: 'short', day: 'numeric'
                            }) : 'N/A'}
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 700 }}>
                            <span className="badge badge-in_progress" style={{ fontSize: '0.8rem', padding: '4px 12px', minWidth: 40, textAlign: 'center' }}>
                              {empTasksCount}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </main>

      {isCreateOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Assign New Task</h2>
              <button className="btn btn-secondary" style={{ padding: '4px 8px', borderRadius: 4 }} onClick={() => setIsCreateOpen(false)}>×</button>
            </header>
            
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Implement checkout API"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: 80, resize: 'vertical' }}
                  placeholder="Detail the instructions or dependencies..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select
                  className="form-input"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                >
                  <option value="">-- Leave Unassigned --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 30 }}>
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <div className="spinner" style={{ width: 16, height: 16 }}></div> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditOpen && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Edit Task Assignment</h2>
              <button className="btn btn-secondary" style={{ padding: '4px 8px', borderRadius: 4 }} onClick={() => setIsEditOpen(false)}>×</button>
            </header>

            <form onSubmit={handleEditTask}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: 80, resize: 'vertical' }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select
                  className="form-input"
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                >
                  <option value="">-- Unassigned --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 30 }}>
                <label className="form-label">Status</label>
                <select
                  className="form-input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? <div className="spinner" style={{ width: 16, height: 16 }}></div> : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
