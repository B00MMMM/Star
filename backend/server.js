const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dns = require('node:dns');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json()); // built-in body parser

const dnsServers = process.env.DNS_SERVERS?.split(',').map(server => server.trim()).filter(Boolean);
if (dnsServers?.length) {
  dns.setServers(dnsServers);
  console.info(`[DNS] Using ${dnsServers.length} configured resolver(s).`);
}

const taskRoutes = require('./routes/taskRoutes');
app.use('/api/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.send('API Running');
});

app.use((error, req, res, next) => {
  const errorCode = error.code ? `, code ${error.code}` : '';
  console.error(`[API] ${req.method} ${req.path} failed: ${error.name || 'Error'}${errorCode}`);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({ message: 'Request failed. Check the backend logs.' });
});

function logMongoConnectionFailure(error) {
  const name = error.name || 'Error';
  const code = error.code ? `, code ${error.code}` : '';
  console.error(`[MongoDB] Connection failed: ${name}${code}.`);

  if (error.code === 18 || /authentication failed/i.test(error.message || '')) {
    console.warn('[MongoDB] Authentication failed. Check the database user credentials in MONGO_URI.');
  } else if (name === 'MongoParseError') {
    console.warn('[MongoDB] MONGO_URI is not a valid MongoDB connection string.');
  } else if (name === 'MongooseServerSelectionError') {
    console.warn('[MongoDB] No Atlas server is reachable. Check that the cluster is active, this machine IP is allowed in Atlas Network Access, and outbound TCP port 27017 is available.');
  } else if (/querySrv|ENOTFOUND|ECONNREFUSED/i.test(error.message || '')) {
    console.warn('[DNS] MongoDB DNS lookup failed. Check DNS_SERVERS and that the configured resolver supports SRV records.');
  }
}

async function startServer() {
  if (!process.env.MONGO_URI) {
    console.error('[MongoDB] MONGO_URI is not configured; the backend will not start.');
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch (error) {
    logMongoConnectionFailure(error);
    process.exitCode = 1;
    return;
  }

  console.info('[MongoDB] Connected.');
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`[HTTP] Server listening on port ${port}.`));
}

startServer();