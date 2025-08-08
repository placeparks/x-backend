// server.js  ───────────
require('dotenv').config();

const express       = require('express');
const cors          = require('cors');
const cookieParser  = require('cookie-parser');

const authRoutes    = require('../routes/auth');
const twitterRoutes = require('../routes/twitter');

const app = express();

/* ----------  CORS  ---------- */
const corsOptions = {
  origin: true,                       // reflect caller (localhost:3000 in dev)
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
// ❌ app.options('*', cors(corsOptions));   ← removed
//   (If you insist, use  app.options('/:any(*)', cors(corsOptions));)

/* ----------  Middleware  ---------- */
app.use(express.json());
app.use(cookieParser());

/* ----------  Routes  ---------- */
app.use('/api/auth',    authRoutes);
app.use('/api/twitter', twitterRoutes);

/* ----------  Start  ---------- */

module.exports = (req, res) => app(req, res)
