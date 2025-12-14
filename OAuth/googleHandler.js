const { google } = require('googleapis');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

if (!process.env.GOOGLE_REDIRECT_URI) {
    console.warn("WARNING: GOOGLE_REDIRECT_URI is not defined in environment variables. OAuth may fail.");
}

const fs = require('fs');


const TOKEN_PATH = path.join(__dirname, 'tokens.json');

let userSession = null;

// Load tokens on startup if they exist
// Load tokens on startup if they exist
// DISABLED: User requested no persistence.
// if (fs.existsSync(TOKEN_PATH)) {
//     try {
//         const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
//         oauth2Client.setCredentials(tokens);
//         userSession = tokens;
//         console.error("Loaded saved tokens.");
//     } catch (e) {
//         console.error("Failed to load saved tokens:", e);
//     }
// }

const generateAuthUrl = () => {
    const scopes = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'];
    const opts = {
        access_type: 'offline',
        scope: scopes
    };
    if (process.env.GOOGLE_REDIRECT_URI) {
        opts.redirect_uri = process.env.GOOGLE_REDIRECT_URI;
    }
    return oauth2Client.generateAuthUrl(opts);
};

const handleCallback = async (code) => {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);
    userSession = tokens;

    // persistence disabled per user request
    // tokens are now session-only
    console.error("Tokens acquired for current session.");

    return tokens;
};

const isAuthenticated = () => !!userSession;

const logout = () => {
    userSession = null;
    oauth2Client.setCredentials({});
    if (fs.existsSync(TOKEN_PATH)) {
        try {
            fs.unlinkSync(TOKEN_PATH);
            console.error("Tokens file deleted.");
            return true;
        } catch (e) {
            console.error("Failed to delete tokens file:", e);
            throw e;
        }
    }
    return true; // Already signed out or file doesn't exist
};

module.exports = {
    oauth2Client,
    generateAuthUrl,
    handleCallback,
    isAuthenticated,
    logout
};
