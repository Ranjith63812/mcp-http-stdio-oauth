const WebSocket = require('ws');

const setupWebSocket = (serverPort) => {
    const wss = new WebSocket.Server({ port: serverPort });

    wss.on('connection', (ws) => {
        console.log('Client connected via WebSocket');

        ws.on('message', (message) => {
            console.log(`Received message: ${message}`);
            // TODO: Handle MCP protocol over WebSocket here if needed
            ws.send(`Echo: ${message}`);
        });

        ws.on('close', () => {
            console.log('Client disconnected');
        });
    });

    console.log(`WebSocket server started on port ${serverPort}`);
    return wss;
};

module.exports = { setupWebSocket };
