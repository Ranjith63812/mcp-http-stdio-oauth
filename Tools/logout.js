const { ToolSchema } = require('@modelcontextprotocol/sdk/types.js');

const logout = {
    name: "logout",
    description: "Sign out and clear saved authentication credentials.",
    inputSchema: {
        type: "object",
        properties: {},
        required: []
    }
};

module.exports = logout;
