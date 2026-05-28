const db = require('../config/db');

exports.createTask = async (req, res) => {
  const { title, description, assigned_to, due_date } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Task title is required.' });
  }

  try {
    if (assigned_to) {
      const [user] = await db.query('SELECT id, role FROM users WHERE id = ?', [assigned_to]);
      if (user.length === 0) {
        return res.status(404).json({ message: 'Assigned employee not found.' });
      }
      if (user[0].role !== 'employee') {
        return res.status(400).json({ message: 'Tasks can only be assigned to employees.' });
      }
    }

    const [result] = await db.query(
      'INSERT INTO tasks (title, description, assigned_to, due_date, status) VALUES (?, ?, ?, ?, ?)',
      [title, description || null, assigned_to || null, due_date || null, 'pending']
    );

    return res.status(201).json({
      message: 'Task created successfully.',
      taskId: result.insertId
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error while creating task.' });
  }
};

exports.getAllTasks = async (req, res) => {
  const { status, q } = req.query;

  try {
    let query = `
      SELECT t.*, u.name AS assigned_to_name, u.email AS assigned_to_email 
      FROM tasks t 
      LEFT JOIN users u ON t.assigned_to = u.id
    `;
    const params = [];
    const whereConditions = [];

    if (status) {
      whereConditions.push('t.status = ?');
      params.push(status);
    }

    if (q) {
      whereConditions.push('(t.title LIKE ? OR t.description LIKE ?)');
      const match = `%${q}%`;
      params.push(match, match);
    }

    if (whereConditions.length > 0) {
      query += ' WHERE ' + whereConditions.join(' AND ');
    }

    query += ' ORDER BY t.created_at DESC';

    const [tasks] = await db.query(query, params);
    return res.status(200).json(tasks);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to retrieve tasks.' });
  }
};

exports.getTaskById = async (req, res) => {
  const { id } = req.params;

  try {
    const [tasks] = await db.query(
      `SELECT t.*, u.name AS assigned_to_name, u.email AS assigned_to_email 
       FROM tasks t 
       LEFT JOIN users u ON t.assigned_to = u.id 
       WHERE t.id = ?`,
      [id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    return res.status(200).json(tasks[0]);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to retrieve task details.' });
  }
};

exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, assigned_to, due_date, status } = req.body;

  try {
    const [existing] = await db.query('SELECT * FROM tasks WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const task = existing[0];

    if (req.user.role === 'employee') {
      if (task.assigned_to !== req.user.id) {
        return res.status(403).json({ message: 'Forbidden. You are not assigned to this task.' });
      }

      if (!status) {
        return res.status(400).json({ message: 'Only status can be updated by employees.' });
      }

      const validStatuses = ['pending', 'in_progress', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }

      await db.query('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);
      return res.status(200).json({ message: 'Task status updated successfully.' });
    }

    const updatedTitle = title !== undefined ? title : task.title;
    const updatedDesc = description !== undefined ? description : task.description;
    const updatedDue = due_date !== undefined ? due_date : task.due_date;
    const updatedStatus = status !== undefined ? status : task.status;
    let updatedAssigned = task.assigned_to;

    if (assigned_to !== undefined) {
      if (assigned_to === null) {
        updatedAssigned = null;
      } else {
        const [user] = await db.query('SELECT id FROM users WHERE id = ? AND role = "employee"', [assigned_to]);
        if (user.length === 0) {
          return res.status(404).json({ message: 'Assigned employee not found.' });
        }
        updatedAssigned = assigned_to;
      }
    }

    await db.query(
      `UPDATE tasks 
       SET title = ?, description = ?, assigned_to = ?, due_date = ?, status = ? 
       WHERE id = ?`,
      [updatedTitle, updatedDesc, updatedAssigned, updatedDue, updatedStatus, id]
    );

    return res.status(200).json({ message: 'Task updated successfully by admin.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update task.' });
  }
};

exports.getTasksByUserId = async (req, res) => {
  const { id } = req.params;
  const employeeId = parseInt(id, 10);

  if (req.user.role === 'employee' && req.user.id !== employeeId) {
    return res.status(403).json({ message: 'Access denied. You can only view your own tasks.' });
  }

  try {
    const [tasks] = await db.query(
      'SELECT * FROM tasks WHERE assigned_to = ? ORDER BY due_date ASC',
      [employeeId]
    );
    return res.status(200).json(tasks);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to retrieve user tasks.' });
  }
};
