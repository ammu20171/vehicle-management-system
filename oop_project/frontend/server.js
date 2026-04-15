const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize SQLite database
const dbPath = path.join(__dirname, 'vehicles.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        db.run(`CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL,
            brand TEXT NOT NULL,
            name TEXT NOT NULL,
            year INTEGER NOT NULL,
            specs TEXT
        )`, () => {
            // Seed database from C++ if empty
            db.get("SELECT COUNT(*) as count FROM vehicles", (err, row) => {
                if (row && row.count === 0) {
                    console.log("Database is empty. Seeding from C++ showcase...");
                    const executablePath = path.join(__dirname, '..', 'oop_showcase');
                    exec(`"${executablePath}" --json`, (error, stdout) => {
                        if (!error && stdout) {
                            try {
                                const cppVehicles = JSON.parse(stdout);
                                const stmt = db.prepare("INSERT INTO vehicles (type, brand, name, year, specs) VALUES (?, ?, ?, ?, ?)");
                                cppVehicles.forEach(v => {
                                    stmt.run(v.type, v.brand, v.name, v.year, v.specs);
                                });
                                stmt.finalize();
                                console.log("Seeding complete.");
                            } catch (e) {
                                console.error("Error parsing C++ JSON during seeding:", e.message);
                            }
                        }
                    });
                }
            });
        });
    }
});

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to add a new vehicle
app.post('/api/vehicles', (req, res) => {
    const { type, brand, name, year, specs } = req.body;
    if (!type || !brand || !name || !year) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `INSERT INTO vehicles (type, brand, name, year, specs) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [type, brand, name, year, specs], function(err) {
        if (err) {
            console.error('Error inserting vehicle:', err.message);
            return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ id: this.lastID, type, brand, name, year, specs });
    });
});

// API endpoint to update an existing vehicle
app.put('/api/vehicles/:id', (req, res) => {
    const { id } = req.params;
    const { type, brand, name, year, specs } = req.body;
    
    if (!type || !brand || !name || !year) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `UPDATE vehicles SET type = ?, brand = ?, name = ?, year = ?, specs = ? WHERE id = ?`;
    db.run(sql, [type, brand, name, year, specs, id], function(err) {
        if (err) {
            console.error('Error updating vehicle:', err.message);
            return res.status(500).json({ error: 'Database error' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }
        res.json({ id: parseInt(id, 10), type, brand, name, year, specs });
    });
});

// API endpoint to delete a vehicle
app.delete('/api/vehicles/:id', (req, res) => {
    const { id } = req.params;
    
    const sql = `DELETE FROM vehicles WHERE id = ?`;
    db.run(sql, [id], function(err) {
        if (err) {
            console.error('Error deleting vehicle:', err.message);
            return res.status(500).json({ error: 'Database error' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }
        res.status(200).json({ message: 'Vehicle deleted successfully' });
    });
});

// API endpoint to fetch vehicles purely from SQLite
app.get('/api/vehicles', (req, res) => {
    db.all("SELECT * FROM vehicles ORDER BY id ASC", [], (err, rows) => {
        if (err) {
            console.error('Database query error:', err.message);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
