import { supabase } from '../config/supabaseClient.js';

// CLIENT: Get all accessible PDFs (public OR uploaded by user)
export const getAllPdfs = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('documents')
      .select('document_id, title, description, file_path, status, uploader_id, created_at')
      .or(`status.eq.public,uploader_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Get PDFs Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// CLIENT: Get specific PDF by ID
export const getPdfById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('documents')
      .select('document_id, title, description, file_path, status, uploader_id, created_at')
      .eq('document_id', id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Document not found' });

    // Check if user has access (public OR uploaded by user)
    if (data.status !== 'public' && data.uploader_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.status(200).json(data);

  } catch (error) {
    console.error("Get PDF Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// ADMIN: Upload new PDF
export const uploadPdf = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const file = req.file;
    const userId = req.user.id;

    if (!file || !title) {
      return res.status(400).json({ error: 'File and title are required' });
    }

    // Upload file to Supabase Storage
    const fileName = `${Date.now()}_${file.originalname}`;
    const { data: storageData, error: storageError } = await supabase.storage
      .from('glc-pdfs')
      .upload(`public/${fileName}`, file.buffer, {
        contentType: file.mimetype
      });

    if (storageError) throw storageError;

    // Save document metadata to database
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .insert([{
        title,
        description: description || '',
        file_path: `public/${fileName}`,
        status: status || 'private',
        uploader_id: userId
      }])
      .select()
      .single();

    if (docError) throw docError;

    res.status(201).json(docData);

  } catch (error) {
    console.error("Upload PDF Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// ADMIN: Edit PDF metadata
export const editPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;
    const userId = req.user.id;

    // Verify the PDF belongs to the user
    const { data: docData, error: checkError } = await supabase
      .from('documents')
      .select('uploader_id')
      .eq('document_id', id)
      .single();

    if (checkError) throw checkError;
    if (!docData) return res.status(404).json({ error: 'Document not found' });
    if (docData.uploader_id !== userId) {
      return res.status(403).json({ error: 'Only uploader can edit this document' });
    }

    // Update document
    const { data, error } = await supabase
      .from('documents')
      .update({
        ...(title && { title }),
        ...(description && { description }),
        ...(status && { status })
      })
      .eq('document_id', id)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Edit PDF Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// ADMIN: Request PDF deletion
export const requestPdfDeletion = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    // Verify the PDF belongs to the user
    const { data: docData, error: checkError } = await supabase
      .from('documents')
      .select('uploader_id')
      .eq('document_id', id)
      .single();

    if (checkError) throw checkError;
    if (!docData) return res.status(404).json({ error: 'Document not found' });
    if (docData.uploader_id !== userId) {
      return res.status(403).json({ error: 'Only uploader can request deletion' });
    }

    // Create deletion request
    const { data, error } = await supabase
      .from('requests')
      .insert([{
        document_id: id,
        requester_id: userId,
        type: 'deletion',
        status: 'pending',
        reason: reason || ''
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);

  } catch (error) {
    console.error("Request Deletion Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// CLIENT: Request access to private PDF
export const requestPdfAccess = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    // Verify document exists
    const { data: docData, error: checkError } = await supabase
      .from('documents')
      .select('document_id')
      .eq('document_id', id)
      .single();

    if (checkError) throw checkError;
    if (!docData) return res.status(404).json({ error: 'Document not found' });

    // Create access request
    const { data, error } = await supabase
      .from('requests')
      .insert([{
        document_id: id,
        requester_id: userId,
        type: 'access',
        status: 'pending',
        reason: reason || ''
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);

  } catch (error) {
    console.error("Request Access Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// SUPERADMIN: Get all pending deletion requests
export const getDeletionRequests = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .select('request_id, document_id, requester_id, type, status, reason, created_at')
      .eq('type', 'deletion')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Get Deletion Requests Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// SUPERADMIN: Approve deletion request
export const approveDeletion = async (req, res) => {
  try {
    const { requestId } = req.params;

    // Get the request
    const { data: requestData, error: getError } = await supabase
      .from('requests')
      .select('document_id, request_id')
      .eq('request_id', requestId)
      .single();

    if (getError) throw getError;
    if (!requestData) return res.status(404).json({ error: 'Request not found' });

    // Delete the document from storage and database
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .select('file_path')
      .eq('document_id', requestData.document_id)
      .single();

    if (docError) throw docError;

    // Delete file from storage
    const fileName = docData.file_path.split('/').pop();
    await supabase.storage
      .from('glc-pdfs')
      .remove([`public/${fileName}`]);

    // Delete document record
    await supabase
      .from('documents')
      .delete()
      .eq('document_id', requestData.document_id);

    // Update request status
    const { data, error } = await supabase
      .from('requests')
      .update({ status: 'approved' })
      .eq('request_id', requestId)
      .select()
      .single();

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Approve Deletion Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// SUPERADMIN: Deny deletion request
export const denyDeletion = async (req, res) => {
  try {
    const { requestId } = req.params;

    const { data, error } = await supabase
      .from('requests')
      .update({ status: 'denied' })
      .eq('request_id', requestId)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Request not found' });

    res.status(200).json(data);

  } catch (error) {
    console.error("Deny Deletion Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// SUPERADMIN: Get all users
export const getAllUsers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('profile_id as id, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json(data);

  } catch (error) {
    console.error("Get Users Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};
