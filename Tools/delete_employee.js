const delete_employee = {
    name: "delete_employee",
    description: "Delete an employee by ID",
    inputSchema: {
        type: "object",
        properties: { id: { type: "string" } },
        required: ["id"]
    }
};

module.exports = delete_employee;
