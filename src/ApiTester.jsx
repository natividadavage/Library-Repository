import React, { useState } from 'react';

const ApiTester = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  // 1. FIXED LOGIN: This MUST save the token to localStorage
  const handleLogin = async () => {
    setStatus('Logging in...');
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // This is the most important part!
        localStorage.setItem('token', data.token); 
        setStatus(`✅ Login successful! Token saved in browser.`);
      } else {
        setStatus(`❌ ${data.error || 'Login failed'}`);
      }
    } catch (err) {
      setStatus('❌ Backend offline or Login URL wrong');
    }
  };

  // 2. FIXED UPLOAD: This MUST send the token to the backend
  const handleUpload = async () => {
    if (!file) {
      setStatus('❌ Please select a file first');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setStatus('❌ Error: No token found. Please Login first!');
      return;
    }

    setStatus('Uploading...');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:5000/api/pdfs/upload', {
        method: 'POST',
        headers: {
          // Tell the backend who you are
          'Authorization': `Bearer ${token}` 
        },
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        setStatus(`✅ Success: ${data.message}`);
        setFile(null);
      } else {
        setStatus(`❌ Server said: ${data.error}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setStatus(`❌ Upload failed: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: 'auto', fontFamily: 'Arial' }}>
      <h2>Backend Tester (Fixed)</h2>

      {/* Login Section */}
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
        <h3>Step 1: Login</h3>
        <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} style={{ width: '90%', padding: '8px', marginBottom: '10px' }} />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} style={{ width: '90%', padding: '8px', marginBottom: '10px' }} />
        <button onClick={handleLogin} style={{ background: '#4CAF50', color: 'white', padding: '10px', width: '100%', border: 'none', borderRadius: '5px' }}>
          Login & Save Token
        </button>
      </div>

      {/* Upload Section */}
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '10px' }}>
        <h3>Step 2: Upload PDF</h3>
        <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} style={{ marginBottom: '15px' }} />
        <button onClick={handleUpload} style={{ background: '#FF9800', color: 'white', padding: '10px', width: '100%', border: 'none', borderRadius: '5px' }}>
          Upload with Token
        </button>
      </div>

      {/* Status Bar */}
      {status && (
        <div style={{ marginTop: '20px', padding: '15px', borderRadius: '5px', background: status.includes('✅') ? '#d4edda' : '#f8d7da', color: status.includes('✅') ? '#155724' : '#721c24' }}>
          {status}
        </div>
      )}
    </div>
  );
};

export default ApiTester;