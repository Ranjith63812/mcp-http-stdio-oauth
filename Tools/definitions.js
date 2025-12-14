const list_employees = require('./list_employees');
const add_employee = require('./add_employee');
const update_employee = require('./update_employee');
const delete_employee = require('./delete_employee');
const logout = require('./logout');

const TOOLS = [
    list_employees,
    add_employee,
    update_employee,
    delete_employee,
    logout
];

module.exports = { TOOLS };

