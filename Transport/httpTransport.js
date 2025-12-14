const { SSEServerTransport } = require('@modelcontextprotocol/sdk/server/sse.js');

const setupHttp = (app, server) => {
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
};

module.exports = { setupHttp };
