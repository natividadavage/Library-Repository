import { supabase } from '../config/supabaseClient.js';

// Verify token and attach user to request
const verifyToken = async (token) => {
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw new Error("Invalid session");
  return user;
};

// Get user profile with role
const getUserProfile = async (userId) => {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('profile_id', userId)
    .single();
  if (error) throw new Error("User profile not found");
  return profile;
};

export const isAuthenticated = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(' ')[1];

  try {
    const user = await verifyToken(token);
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

export const isAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(' ')[1];

  try {
    const user = await verifyToken(token);
    const profile = await getUserProfile(user.id);

    if (profile?.role !== 'admin' && profile?.role !== 'superadmin') {
      return res.status(403).json({ error: "Access denied. Admins only." });
    }

    req.user = user;
    req.userRole = profile.role;
    next();
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

export const isSuperAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(' ')[1];

  try {
    const user = await verifyToken(token);
    const profile = await getUserProfile(user.id);

    if (profile?.role !== 'superadmin') {
      return res.status(403).json({ error: "Access denied. Superadmins only." });
    }

    req.user = user;
    req.userRole = profile.role;
    next();
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};