const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:30001');

ws.on('open', () => {
    console.log('Connected to WebSocket server');

    // Send a JSON-RPC request (MCP style)
    const request = {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/list",
        params: {}
    };

    console.log('Sending:', JSON.stringify(request));
    ws.send(JSON.stringify(request));
});

ws.on('message', (data) => {
    console.log('Received:', data.toString());
    ws.close();
});

ws.on('error', (err) => {
    console.error('WebSocket error:', err);
});
