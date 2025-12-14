const update_employee = {
    name: "update_employee",
    description: "Update an existing employee",
    inputSchema: {
        type: "object",
        properties: {
            id: { type: "string" },
            name: { type: "string" },
            position: { type: "string" },
            email: { type: "string" }
        },
        required: ["id"]
    }
};

module.exports = update_employee;
