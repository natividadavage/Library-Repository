import { supabase } from '../config/supabaseClient.js';

// --- REGISTER LOGIC ---
export const register = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Ensure a profile exists for the new user. Use upsert to avoid duplicate-key errors
    // (if a DB trigger or another process already created the profile).
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .upsert([
        {
          profile_id: data.user.id,
          email: email,
          role: 'client'
        }
      ], { onConflict: 'profile_id' });

    if (profileError) {
      console.error('Profile upsert error:', profileError);
      return res.status(400).json({ error: 'Failed to create or update user profile: ' + profileError.message });
    }

    res.status(201).json({ 
      message: "Registration successful! Please check your email for verification.", 
      user: data.user 
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- LOGIN LOGIC ---
export const login = async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return res.status(401).json({ error: error.message });
  }
  try {
    // Fetch role from profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('profile_id', data.user.id)
      .single();

    if (profileError) throw profileError;

    // Return token and role to the client
    res.status(200).json({
      message: 'Login successful',
      token: data.session?.access_token,
      user: data.user,
      role: profile?.role || 'client'
    });
  } catch (err) {
    console.error('Login/profile error:', err.message || err);
    // Still return token if available but warn client
    res.status(200).json({
      message: 'Login successful (role lookup failed)',
      token: data.session?.access_token,
      user: data.user
    });
  }
};

// --- GET USER ROLE ---
export const getUserRole = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('profile_id', userId)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'User profile not found' });

    res.status(200).json({
      role: data.role,
      user_id: userId
    });

  } catch (error) {
    console.error("Get User Role Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};