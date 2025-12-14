const { setupWebSocket } = require('../WebSocket/wsServer');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');

const initializeDeployment = async (mode, server, app, port) => {
    console.log(`Initializing deployment in ${mode} mode...`);

    switch (mode) {
        case 'http':
            // HTTP/SSE is handled by the express app setup in mcp_server.js
            // This is just a placeholder to confirm HTTP mode.
            console.log('HTTP mode active. Ensure SSE transport is configured.');
            break;

        case 'websocket':
            // Start WebSocket server on a separate port or same (if attached to http server)
            // For simplicity, using a different port or assuming standalone for now
            const wsPort = port + 1;
            setupWebSocket(wsPort);
            break;

        case 'stdio':
            const transport = new StdioServerTransport();
            await server.connect(transport);
            console.log('Stdio transport connected.');
            break;

        default:
            console.log(`Unknown mode: ${mode}. Defaulting to HTTP.`);
    }
};

module.exports = { initializeDeployment };
