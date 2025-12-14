const add_employee = {
    name: "add_employee",
    description: "Add a new employee",
    inputSchema: {
        type: "object",
        properties: {
            name: { type: "string" },
            position: { type: "string" },
            email: { type: "string" }
        },
        required: ["name", "position", "email"]
    }
};

module.exports = add_employee;
