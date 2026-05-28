const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function seed() {
  console.log('Starting database seeding...');
  let connection;

  try {
    connection = await db.getConnection();

    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`schema.sql not found at ${schemaPath}`);
    }

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    const statements = schemaSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => {
        if (stmt.length === 0) return false;
        const upper = stmt.toUpperCase();
        return !upper.startsWith('CREATE DATABASE') && !upper.startsWith('USE');
      });

    console.log(`Executing ${statements.length} DDL statements from schema.sql...`);
    for (const statement of statements) {
      const cleanStatement = statement
        .split('\n')
        .filter(line => {
          const trimmed = line.trim();
          return trimmed.length > 0 && !trimmed.startsWith('--') && !trimmed.startsWith('/*');
        })
        .join('\n')
        .trim();

      if (cleanStatement.length === 0) continue;
      await connection.query(cleanStatement);
    }
    console.log('Database tables initialized successfully.');

    const adminPassword = await bcrypt.hash('admin123', 10);
    const employeePassword = await bcrypt.hash('employee123', 10);

    console.log('Seeding initial users...');

    await connection.query(
      `INSERT INTO users (name, email, password, role) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE id=id`,
      ['Admin Manager', 'admin@tracker.com', adminPassword, 'admin']
    );

    const employees = [
      ['Shourav Kumar', 'shourav@tracker.com', employeePassword],
      ['Rahul Sharma', 'rahul@tracker.com', employeePassword],
      ['Priya Patel', 'priya@tracker.com', employeePassword]
    ];

    for (const [name, email, hashedPass] of employees) {
      await connection.query(
        `INSERT INTO users (name, email, password, role) 
         VALUES (?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE id=id`,
        [name, email, hashedPass, 'employee']
      );
    }
    console.log('Users seeded successfully!');

    console.log('Seeding initial tasks...');
    const [shouravUser] = await connection.query('SELECT id FROM users WHERE email = "shourav@tracker.com"');
    const [rahulUser] = await connection.query('SELECT id FROM users WHERE email = "rahul@tracker.com"');

    if (shouravUser.length > 0 && rahulUser.length > 0) {
      const shouravId = shouravUser[0].id;
      const rahulId = rahulUser[0].id;

      const tasks = [
        ['Setup React Front-end Scaffold', 'Initialize Vite, install Tailwind CSS, and configure routing structures.', shouravId, 'in_progress', '2026-06-01'],
        ['Secure Core API Authentication', 'Verify JWT generation, token verification middleware, and password hashing procedures.', shouravId, 'completed', '2026-05-30'],
        ['Draft UI Mockups & Wireframes', 'Design modern administrative grid structures and interactive charts.', rahulId, 'pending', '2026-06-05']
      ];

      for (const [title, desc, assigned, status, due] of tasks) {
        await connection.query(
          `INSERT INTO tasks (title, description, assigned_to, status, due_date) 
           VALUES (?, ?, ?, ?, ?)`,
          [title, desc, assigned, status, due]
        );
      }
      console.log('Initial tasks seeded successfully!');
    }

    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) connection.release();
  }
}

seed();
