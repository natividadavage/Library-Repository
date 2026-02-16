import express from 'express';
import { supabase } from './backend/config/supabaseClient.js';
import authRoutes from './backend/routes/authRoutes.js';
import pdfRoutes from './backend/routes/pdfRoutes.js';
// 1. IMPORT the new request routes
import requestRoutes from './backend/routes/requestRoutes.js'; 
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Add logging middleware
app.use((req, res, next) => {
  console.log(`📍 ${req.method} ${req.path}`);
  next();
});

// Connection Test Logic
async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('email, role')
      .limit(5);

    if (error) {
      console.error('❌ Supabase Connection Failed:', error.message);
    } else {
      console.log('✅ Supabase Connected! Active Profiles:', data.length);
    }
  } catch (err) {
    console.error('❌ Connection test error:', err.message);
  }
}

// 2. Routing
app.get('/', (req, res) => {
  res.json({ message: 'GLC Library Repository API is running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/pdfs', pdfRoutes);
// 2. REGISTER the new request routes
app.use('/api/requests', requestRoutes); 

// Serve static files
app.use(express.static(__dirname));

// 3. Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Request System active at /api/requests`);
  testConnection(); 
});