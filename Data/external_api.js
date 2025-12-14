const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'employees.json');
const logger = require('../Logs/logger');

app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
    logger.info(`[API] ${req.method} ${req.url}`);
    next();
});

// Helper to read data
const readData = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error reading data:", error);
        return [];
    }
};

// Helper to write data
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error writing data:", error);
    }
};

// List Employees
app.get('/employees', (req, res) => {
    const employees = readData();
    res.json(employees);
});

// Add Employee
app.post('/employees', (req, res) => {
    const employees = readData();
    const { name, position, email } = req.body;
    const newEmployee = {
        id: (employees.length > 0 ? Math.max(...employees.map(e => parseInt(e.id))) + 1 : 1).toString(),
        name,
        position,
        email
    };
    employees.push(newEmployee);
    writeData(employees);
    res.status(201).json(newEmployee);
});

// Update Employee
app.put('/employees/:id', (req, res) => {
    const employees = readData();
    const { id } = req.params;
    const { name, position, email } = req.body;
    const index = employees.findIndex(emp => emp.id === id);

    if (index !== -1) {
        employees[index] = { ...employees[index], name, position, email };
        writeData(employees);
        res.json(employees[index]);
    } else {
        res.status(404).json({ message: 'Employee not found' });
    }
});

// Delete Employee
app.delete('/employees/:id', (req, res) => {
    let employees = readData();
    const { id } = req.params;
    const initialLength = employees.length;
    employees = employees.filter(emp => emp.id !== id);

    if (employees.length < initialLength) {
        writeData(employees);
        res.status(204).send();
    } else {
        res.status(404).json({ message: 'Employee not found' });
    }
});

app.listen(PORT, () => {
    console.log(`External API (Mock Storage) running on http://localhost:${PORT}`);
});
