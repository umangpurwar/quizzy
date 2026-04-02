// server entry point

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION — Shutting down...');
  console.error(`   ${err.name}: ${err.message}`);
  console.error(err.stack);
  process.exit(1);
});

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log('Quiz App API Started');
    console.log(`Port    : ${PORT}`);
    console.log(`Mode    : ${NODE_ENV}`);
    console.log(`Health  : http://localhost:${PORT}/health`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION — Shutting down gracefully...');
    console.error(`   ${err.name}: ${err.message}`);
    server.close(() => {
      process.exit(1);
    });
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  });
};

startServer();