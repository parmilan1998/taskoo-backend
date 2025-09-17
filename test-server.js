const express = require('express');
const app = express();

app.get('/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

const server = app.listen(3000, () => {
  console.log('🚀 Test server running on http://localhost:3000');
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});
