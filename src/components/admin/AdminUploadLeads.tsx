import React, { useState } from 'react';
import { uploadLeads } from '../../services/api';
import type { LeadListItem } from '../../types/admin';
import AdminLeadLists from './AdminLeadLists';

interface AdminUploadLeadsProps {
    onUploadSuccess: () => void;
    lists: LeadListItem[];
}

const AdminUploadLeads: React.FC<AdminUploadLeadsProps> = ({ onUploadSuccess, lists }) => {
    const [file, setFile] = useState<File | null>(null);
    const [listName, setListName] = useState('');
    const [campaignType, setCampaignType] = useState('');
    const [uploadMsg, setUploadMsg] = useState('');
    const [uploadErr, setUploadErr] = useState('');
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;
        setUploadErr('');
        setUploadMsg('');
        setUploading(true);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('list_name', listName);
        formData.append('campaign_type', campaignType);

        try {
            const res = await uploadLeads(formData);
            setUploadMsg(res.data.message);
            setFile(null);
            setListName('');
            setCampaignType('');
            onUploadSuccess();
        } catch (err: any) {
            setUploadErr(err.response?.data?.error || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="fade-in">
            <div className="admin-header">Upload Lead List</div>
            <div className="admin-card">
                <form onSubmit={handleUpload}>
                    <div className="admin-form-row">
                        <div>
                            <label className="admin-input-label">List Name</label>
                            <input
                                className="admin-input"
                                placeholder="e.g. Trucking Campaign Nov 2025"
                                value={listName}
                                onChange={(e) => setListName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="admin-input-label">Campaign Type</label>
                            <input
                                className="admin-input"
                                placeholder="e.g. Trucking, Solar"
                                value={campaignType}
                                onChange={(e) => setCampaignType(e.target.value)}
                            />
                        </div>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                        <label className="admin-input-label">CSV File</label>
                        <div className="upload-box">
                            <div className="upload-text">
                                {file ? file.name : 'Select a CSV file with phone numbers and optional columns'}
                            </div>
                            <label className="upload-btn" style={{ cursor: 'pointer' }}>
                                CHOOSE FILE
                                <input
                                    type="file"
                                    accept=".csv"
                                    style={{ display: 'none' }}
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                />
                            </label>
                        </div>
                    </div>
                    {uploadErr && <div className="error-msg" style={{ marginBottom: '10px' }}>{uploadErr}</div>}
                    {uploadMsg && <div className="success-msg" style={{ marginBottom: '10px' }}>{uploadMsg}</div>}
                    <button className="admin-btn" type="submit" disabled={uploading || !file}>
                        {uploading ? 'UPLOADING...' : 'UPLOAD LEADS'}
                    </button>
                </form>
            </div>
            <div style={{ marginTop: '30px' }}>
                <AdminLeadLists lists={lists} />
            </div>
        </div>
    );
};

export default AdminUploadLeads;
