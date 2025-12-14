const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const fs = require('fs');



const express = require('express');
const cors = require('cors');
const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const z = require('zod');

// Imports from new structure
const apiClient = require('./api_client');
const { oauth2Client, generateAuthUrl, handleCallback, isAuthenticated, logout } = require('./OAuth/googleHandler');
const { ensureAuthenticated } = require('./Middleware/authMiddleware');
const logger = require('./Logs/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
    logger.info(`${req.method} ${req.url}`);
    next();
});

app.use(cors());

// --- OAuth Routes ---
app.get('/auth/login', (req, res) => {
    const url = generateAuthUrl();
    res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
    const { code } = req.query;
    try {
        await handleCallback(code);
        res.send('Authentication successful! You can now use the MCP tools.');
    } catch (error) {
        console.error('Error during authentication', error);
        res.status(500).send('Authentication failed');
    }
});

// --- MCP Server Setup ---
const server = new Server(
    { name: "Employee Manager", version: "1.0.0" },
    { capabilities: { tools: {} } }
);

const { TOOLS } = require('./Tools/definitions');

// --- Handlers ---
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    // Check authentication manually here to return a helpful message instead of throwing
    if (name !== 'logout' && !isAuthenticated()) {
        const loginUrl = generateAuthUrl();
        return {
            content: [{
                type: "text",
                text: `Authentication Required.\n\nPlease sign in using this link:\n${loginUrl}\n\nOnce authenticated, please try your request again.`
            }],
            isError: true
        };
    }

    logger.info(`Executing tool: ${name} with args: ${JSON.stringify(args)}`);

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

            case "logout":
                logout();
                return { content: [{ type: "text", text: "Logged out successfully. Credentials cleared." }] };

            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    } catch (error) {
        logger.error(`Tool execution failed: ${error.message}`);
        return {
            content: [{ type: "text", text: `Error: ${error.message}` }],
            isError: true
        };
    }
});

// --- Transport Setup ---
const args = process.argv.slice(2);
const mode = args[0] || 'http';

logger.info(`Starting server in ${mode} mode...`);

// Imports for transports
// Imports for transports
const { setupStdio } = require('./Transport/stdioTransport');
const { setupWebSocket } = require('./Transport/websocketTransport');
const { setupHttp } = require('./Transport/httpTransport');

switch (mode) {
    case 'http':
        setupHttp(app, server);
        app.listen(PORT, () => {
            logger.info(`MCP Server running on http://localhost:${PORT} with SSE`);
            logger.info(`Auth endpoint: http://localhost:${PORT}/auth/login`);
        });
        break;

    case 'stdio':
        // Start Stdio transport for MCP communication
        setupStdio(server).catch(err => logger.error("Stdio setup failed: " + err));

        // *ALSO* start HTTP server to handle OAuth Callbacks (port 3000)
        // This ensures that when the user clicks the login link, there is something listening to receive the token.
        app.listen(PORT, () => {
            logger.info(`Auth Listener running on http://localhost:${PORT} (Stdio mode)`);
        });
        break;

    case 'websocket':
        // For WebSocket, we might want to attach to the HTTP server or run standalone.
        // For simplicity reusing the existing WebSocket setup which starts its own server
        // but note: wsServer.js currently just echoes. It needs to be connected to the MCP server object
        // similar to how SSEServerTransport is. 
        // For now, executing the existing logic (stubbed).
        setupWebSocket(PORT + 1);
        logger.info(`WebSocket stub started on port ${PORT + 1}`);
        break;

    default:
        logger.error(`Unknown mode: ${mode}. Use 'http', 'stdio', or 'websocket'.`);
        process.exit(1);
}
