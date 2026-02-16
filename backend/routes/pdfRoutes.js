import express from 'express';
import multer from 'multer';
import { supabase } from '../config/supabaseClient.js';
import { isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Use Memory Storage so we don't need a local 'uploads' folder
const upload = multer({ storage: multer.memoryStorage() });

// This matches http://localhost:5000/api/pdfs/upload
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    console.log('=== UPLOAD REQUEST ===');
    console.log('File received:', file ? `${file.originalname} (${file.size} bytes)` : 'NO FILE');
    
    if (!file) {
      return res.status(400).json({ error: 'No file received' });
    }

    // TEMP: Just return success without uploading to Supabase
    console.log('✅ File received, returning success');
    return res.status(200).json({ 
      message: '✅ File received successfully!', 
      fileName: file.originalname,
      size: file.size 
    });
    
  } catch (err) {
    console.error('❌ Upload Error:', err.message);
    res.status(500).json({ error: `Server Error: ${err.message}` });
  }
});

export default router;