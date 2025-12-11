require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { google } = require('googleapis');
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { SSEServerTransport } = require('@modelcontextprotocol/sdk/server/sse.js');
// Adjust path for types if needed, trying direct dist path
const { ListToolsRequestSchema, CallToolRequestSchema } = require('@modelcontextprotocol/sdk/types.js'); // check if this works, else use dist/types.js
const apiClient = require('./api_client');
const z = require('zod');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
// app.use(bodyParser.json()); // Conflict with MCP SDK getRawBody

// Google OAuth Setup (Same as before)
const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

let userSession = null;

app.get('/auth/login', (req, res) => {
    const scopes = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'];
    const url = oauth2Client.generateAuthUrl({ access_type: 'offline', scope: scopes });
    res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
    const { code } = req.query;
    try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        userSession = tokens;
        res.send('Authentication successful! You can now use the MCP tools.');
    } catch (error) {
        console.error('Error during authentication', error);
        res.status(500).send('Authentication failed');
    }
});

// MCP Server Setup using low-level Server class
const server = new Server(
    { name: "Employee Manager", version: "1.0.0" },
    { capabilities: { tools: {} } }
);

const ensureAuthenticated = () => {
    if (!userSession) {
        throw new Error("Authentication required. Please visit http://localhost:3000/auth/login");
    }
};

// Tool Definitions
const TOOLS = [
    {
        name: "list_employees",
        description: "List all employees",
        inputSchema: { type: "object", properties: {} }
    },
    {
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
    },
    {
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
    },
    {
        name: "delete_employee",
        description: "Delete an employee by ID",
        inputSchema: {
            type: "object",
            properties: { id: { type: "string" } },
            required: ["id"]
        }
    }
];

// Handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    ensureAuthenticated();
    const { name, arguments: args } = request.params;

    try {
        let result;
        switch (name) {
            case "list_employees":
                result = await apiClient.listEmployees();
                return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };

            case "add_employee":
                result = await apiClient.addEmployee(args);
                return { content: [{ type: "text", text: `Employee added: ${JSON.stringify(result)}` }] };

            case "update_employee":
                result = await apiClient.updateEmployee(args.id, args);
                return { content: [{ type: "text", text: `Employee updated: ${JSON.stringify(result)}` }] };

            case "delete_employee":
                await apiClient.deleteEmployee(args.id);
                return { content: [{ type: "text", text: `Employee ${args.id} deleted successfully.` }] };

            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    } catch (error) {
        return {
            content: [{ type: "text", text: `Error: ${error.message}` }],
            isError: true
        };
    }
});

let transport;

app.get('/sse', async (req, res) => {
    transport = new SSEServerTransport("/messages", res);
    await server.connect(transport);
});

app.post('/messages', async (req, res) => {
    if (transport) {
        await transport.handlePostMessage(req, res);
    } else {
        res.status(404).json({ error: "Session not found" });
    }
});

app.listen(PORT, () => {
    console.log(`MCP Server running on http://localhost:${PORT}`);
    console.log(`Auth endpoint: http://localhost:${PORT}/auth/login`);
});
