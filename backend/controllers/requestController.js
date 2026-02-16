import { supabase } from '../config/supabaseClient.js';

// Create a new request (Access or Deletion)
export const createRequest = async (req, res) => {
    try {
        const { documentId, type, reason } = req.body;
        const requesterId = req.user.id; // From authMiddleware

        const { data, error } = await supabase
            .from('requests')
            .insert([{
                requester_id: requesterId,
                document_id: documentId,
                type: type, // 'access' or 'deletion'
                reason: reason || '',
                status: 'pending'
            }])
            .select();

        if (error) throw error;

        res.status(201).json({ message: "Request submitted successfully", data: data[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Super Admin: Get all pending requests
export const getPendingRequests = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('requests')
            .select(`
                *,
                documents (title),
                profiles (email)
            `)
            .eq('status', 'pending');

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Super Admin: Update request status (Approve/Deny)
export const handleRequestAction = async (req, res) => {
    try {
        const { requestId, status } = req.body; // status: 'approved' or 'denied'

        const { data, error } = await supabase
            .from('requests')
            .update({ status })
            .eq('request_id', requestId)
            .select();

        if (error) throw error;
        res.status(200).json({ message: `Request ${status}`, data: data[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};