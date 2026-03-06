import React, { useState, useEffect } from 'react';
import {
    uploadLeads,
    assignListToAgent,
    getAgents,
    getLeadLists,
    getAllSummary,
    registerAgent,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Agent {
    _id: string;
    name: string;
    email: string;
    license_key: string;
    license_expiry: string;
    is_active: boolean;
    device_id: string;
}

interface LeadListItem {
    _id: string;
    list_name: string;
    campaign_type: string;
    total_leads: number;
    created_at: string;
}

interface AgentSummary {
    _id: string;
    agent_name: string;
    agent_email: string;
    total_dialed: number;
    answered: number;
    callbacks: number;
    not_interested: number;
    answer_rate: number;
}

const AdminDashboard: React.FC = () => {
    const { logout } = useAuth();
    const [activeSection, setActiveSection] = useState('upload');
    const [agents, setAgents] = useState<Agent[]>([]);
    const [lists, setLists] = useState<LeadListItem[]>([]);
    const [summaryData, setSummaryData] = useState<AgentSummary[]>([]);
    const [summaryDate, setSummaryDate] = useState(new Date().toISOString().split('T')[0]);

    // Upload form
    const [file, setFile] = useState<File | null>(null);
    const [listName, setListName] = useState('');
    const [campaignType, setCampaignType] = useState('');
    const [uploadMsg, setUploadMsg] = useState('');
    const [uploadErr, setUploadErr] = useState('');
    const [uploading, setUploading] = useState(false);

    // Assign form
    const [selectedAgent, setSelectedAgent] = useState('');
    const [selectedList, setSelectedList] = useState('');
    const [assignMsg, setAssignMsg] = useState('');
    const [assignErr, setAssignErr] = useState('');

    // Create agent form
    const [newAgent, setNewAgent] = useState({
        name: '',
        email: '',
        password: '',
        license_key: '',
        license_expiry: '',
    });
    const [createMsg, setCreateMsg] = useState('');
    const [createErr, setCreateErr] = useState('');

    useEffect(() => {
        loadAgents();
        loadLists();
    }, []);

    useEffect(() => {
        if (activeSection === 'summary') {
            loadSummary();
        }
    }, [activeSection, summaryDate]);

    const loadAgents = async () => {
        try {
            const res = await getAgents();
            setAgents(res.data.agents);
        } catch (err) {
            console.error(err);
        }
    };

    const loadLists = async () => {
        try {
            const res = await getLeadLists();
            setLists(res.data.lists);
        } catch (err) {
            console.error(err);
        }
    };

    const loadSummary = async () => {
        try {
            const res = await getAllSummary(summaryDate);
            setSummaryData(res.data.summary);
        } catch (err) {
            console.error(err);
        }
    };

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
            loadLists();
        } catch (err: any) {
            setUploadErr(err.response?.data?.error || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        setAssignErr('');
        setAssignMsg('');

        try {
            await assignListToAgent(selectedAgent, selectedList);
            setAssignMsg('List assigned successfully');
            setSelectedAgent('');
            setSelectedList('');
        } catch (err: any) {
            setAssignErr(err.response?.data?.error || 'Assignment failed');
        }
    };

    const handleCreateAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateErr('');
        setCreateMsg('');

        try {
            await registerAgent(newAgent);
            setCreateMsg('Agent created successfully');
            setNewAgent({ name: '', email: '', password: '', license_key: '', license_expiry: '' });
            loadAgents();
        } catch (err: any) {
            setCreateErr(err.response?.data?.error || 'Failed to create agent');
        }
    };

    const generateKey = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let key = 'DP-';
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                key += chars[Math.floor(Math.random() * chars.length)];
            }
            if (i < 3) key += '-';
        }
        setNewAgent({ ...newAgent, license_key: key });
    };

    return (
        <div className="admin-layout">
            <div className="admin-sidebar">
                <div className="admin-sidebar-title">DIALPRO ADMIN</div>
                {[
                    { key: 'upload', label: '↑ Upload Leads' },
                    { key: 'assign', label: '→ Assign Lists' },
                    { key: 'agents', label: '👤 Agents' },
                    { key: 'lists', label: '📋 Lead Lists' },
                    { key: 'summary', label: '📊 Summary' },
                ].map((item) => (
                    <button
                        key={item.key}
                        className={`admin-nav-item ${activeSection === item.key ? 'active' : ''}`}
                        onClick={() => setActiveSection(item.key)}
                    >
                        {item.label}
                    </button>
                ))}
                <button className="admin-nav-item" style={{ marginTop: '20px', color: '#ff3b30' }} onClick={logout}>
                    ⏻ Sign Out
                </button>
            </div>

            <div className="admin-content">
                {/* UPLOAD LEADS */}
                {activeSection === 'upload' && (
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
                    </div>
                )}

                {/* ASSIGN LISTS */}
                {activeSection === 'assign' && (
                    <div className="fade-in">
                        <div className="admin-header">Assign List to Agent</div>
                        <div className="admin-card">
                            <form onSubmit={handleAssign}>
                                <div className="admin-form-row">
                                    <div>
                                        <label className="admin-input-label">Agent</label>
                                        <select
                                            className="admin-input"
                                            value={selectedAgent}
                                            onChange={(e) => setSelectedAgent(e.target.value)}
                                            required
                                        >
                                            <option value="">Select agent...</option>
                                            {agents.map((a) => (
                                                <option key={a._id} value={a._id}>
                                                    {a.name} ({a.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="admin-input-label">Lead List</label>
                                        <select
                                            className="admin-input"
                                            value={selectedList}
                                            onChange={(e) => setSelectedList(e.target.value)}
                                            required
                                        >
                                            <option value="">Select list...</option>
                                            {lists.map((l) => (
                                                <option key={l._id} value={l._id}>
                                                    {l.list_name} ({l.total_leads} leads)
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                {assignErr && <div className="error-msg" style={{ marginBottom: '10px' }}>{assignErr}</div>}
                                {assignMsg && <div className="success-msg" style={{ marginBottom: '10px' }}>{assignMsg}</div>}
                                <button className="admin-btn" type="submit">
                                    ASSIGN LIST
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* AGENTS */}
                {activeSection === 'agents' && (
                    <div className="fade-in">
                        <div className="admin-header">Manage Agents</div>

                        {/* Create Agent */}
                        <div className="admin-card" style={{ marginBottom: '20px' }}>
                            <div className="section-tag" style={{ marginBottom: '12px' }}>Create New Agent</div>
                            <form onSubmit={handleCreateAgent}>
                                <div className="admin-form-row">
                                    <div>
                                        <label className="admin-input-label">Name</label>
                                        <input
                                            className="admin-input"
                                            placeholder="Agent name"
                                            value={newAgent.name}
                                            onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="admin-input-label">Email</label>
                                        <input
                                            className="admin-input"
                                            type="email"
                                            placeholder="agent@example.com"
                                            value={newAgent.email}
                                            onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="admin-form-row">
                                    <div>
                                        <label className="admin-input-label">Password</label>
                                        <input
                                            className="admin-input"
                                            type="password"
                                            placeholder="Password"
                                            value={newAgent.password}
                                            onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="admin-input-label">License Key</label>
                                        <div style={{ display: 'flex', gap: '6px' }}>
                                            <input
                                                className="admin-input"
                                                placeholder="DP-XXXX-XXXX-XXXX-XXXX"
                                                value={newAgent.license_key}
                                                onChange={(e) => setNewAgent({ ...newAgent, license_key: e.target.value })}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="admin-btn"
                                                style={{ whiteSpace: 'nowrap', fontSize: '8px' }}
                                                onClick={generateKey}
                                            >
                                                GEN
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '12px' }}>
                                    <label className="admin-input-label">License Expiry</label>
                                    <input
                                        className="admin-input"
                                        type="date"
                                        value={newAgent.license_expiry}
                                        onChange={(e) => setNewAgent({ ...newAgent, license_expiry: e.target.value })}
                                    />
                                </div>
                                {createErr && <div className="error-msg" style={{ marginBottom: '10px' }}>{createErr}</div>}
                                {createMsg && <div className="success-msg" style={{ marginBottom: '10px' }}>{createMsg}</div>}
                                <button className="admin-btn" type="submit">
                                    CREATE AGENT
                                </button>
                            </form>
                        </div>

                        {/* Agent List */}
                        <div className="admin-card">
                            <div className="section-tag" style={{ marginBottom: '12px' }}>
                                All Agents ({agents.length})
                            </div>
                            {agents.length === 0 ? (
                                <div className="empty-state">No agents created yet</div>
                            ) : (
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>License Key</th>
                                            <th>Expires</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {agents.map((a) => (
                                            <tr key={a._id}>
                                                <td style={{ color: '#fff' }}>{a.name}</td>
                                                <td>{a.email}</td>
                                                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '1px' }}>
                                                    {a.license_key}
                                                </td>
                                                <td>
                                                    {a.license_expiry
                                                        ? new Date(a.license_expiry).toLocaleDateString('en-US', {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })
                                                        : '—'}
                                                </td>
                                                <td>
                                                    <span className={`lead-badge ${a.is_active ? 'badge-done' : 'badge-pending'}`}>
                                                        {a.is_active ? 'ACTIVE' : 'DISABLED'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {/* LEAD LISTS */}
                {activeSection === 'lists' && (
                    <div className="fade-in">
                        <div className="admin-header">Lead Lists</div>
                        {lists.length === 0 ? (
                            <div className="empty-state">No lead lists uploaded yet</div>
                        ) : (
                            lists.map((l) => (
                                <div className="admin-card" key={l._id}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>
                                                {l.list_name}
                                            </div>
                                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#666' }}>
                                                {l.campaign_type} · {l.total_leads} leads ·{' '}
                                                {new Date(l.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div className="stat-num" style={{ fontSize: '18px' }}>
                                            {l.total_leads}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* SUMMARY */}
                {activeSection === 'summary' && (
                    <div className="fade-in">
                        <div className="admin-header">Daily Summary</div>
                        <div style={{ marginBottom: '16px' }}>
                            <input
                                className="admin-input"
                                type="date"
                                value={summaryDate}
                                onChange={(e) => setSummaryDate(e.target.value)}
                                style={{ maxWidth: '200px' }}
                            />
                        </div>
                        {summaryData.length === 0 ? (
                            <div className="empty-state">No activity recorded for this date</div>
                        ) : (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Agent</th>
                                        <th>Dialed</th>
                                        <th>Answered</th>
                                        <th>Callbacks</th>
                                        <th>Not Int.</th>
                                        <th>Rate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summaryData.map((s) => (
                                        <tr key={s._id}>
                                            <td style={{ color: '#fff' }}>{s.agent_name}</td>
                                            <td>{s.total_dialed}</td>
                                            <td style={{ color: 'var(--accent-green)' }}>{s.answered}</td>
                                            <td style={{ color: 'var(--accent-gold)' }}>{s.callbacks}</td>
                                            <td style={{ color: 'var(--accent-red)' }}>{s.not_interested}</td>
                                            <td style={{ color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)' }}>
                                                {s.answer_rate.toFixed(1)}%
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
