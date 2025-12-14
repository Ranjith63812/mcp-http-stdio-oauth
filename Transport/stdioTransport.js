const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');

const setupStdio = async (server) => {
    console.error('Initializing Stdio Transport...'); // Stdio transport hijacks stdout, so use stderr for logs
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Stdio Transport connected.');
};

module.exports = { setupStdio };
