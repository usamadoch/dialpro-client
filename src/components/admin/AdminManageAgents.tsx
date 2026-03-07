import React, { useState } from 'react';
import { registerAgent, toggleAgentStatus } from '../../services/api';
import type { Agent } from '../../types/admin';

interface AdminManageAgentsProps {
    agents: Agent[];
    onAgentCreated: () => void;
}

const AdminManageAgents: React.FC<AdminManageAgentsProps> = ({ agents, onAgentCreated }) => {
    const [newAgent, setNewAgent] = useState({
        name: '',
        email: '',
        license_key: '',
        license_expiry: '',
    });
    const [createMsg, setCreateMsg] = useState('');
    const [createErr, setCreateErr] = useState('');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleCreateAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateErr('');
        setCreateMsg('');

        try {
            await registerAgent(newAgent);
            setCreateMsg('Agent created successfully');
            setNewAgent({ name: '', email: '', license_key: '', license_expiry: '' });
            onAgentCreated();
        } catch (err: any) {
            setCreateErr(err.response?.data?.error || 'Failed to create agent');
        }
    };

    const handleToggleStatus = async (id: string, currentStatus: boolean | undefined) => {
        const action = currentStatus ? 'disable' : 'enable';
        if (window.confirm(`Are you sure you want to ${action} this agent?`)) {
            try {
                await toggleAgentStatus(id, !currentStatus);
                onAgentCreated(); // Re-fetch agents to update the UI
            } catch (err) {
                console.error('Failed to toggle status', err);
            }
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
                        <div style={{ visibility: 'hidden', display: 'none' }}>
                            {/* Empty space filler */}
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
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="admin-input-label" style={{ marginBottom: 0 }}>License Expiry</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                {[1, 2, 3, 6, 12].map((months) => (
                                    <button
                                        key={months}
                                        type="button"
                                        className="admin-btn"
                                        style={{ padding: '4px 8px', fontSize: '9px', whiteSpace: 'nowrap' }}
                                        onClick={() => {
                                            const date = new Date();
                                            date.setMonth(date.getMonth() + months);
                                            setNewAgent({ ...newAgent, license_expiry: date.toISOString().split('T')[0] });
                                        }}
                                    >
                                        +{months}M
                                    </button>
                                ))}
                            </div>
                        </div>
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
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {agents.map((a) => (
                                <tr key={a._id}>
                                    <td style={{ color: '#fff' }}>{a.name}</td>
                                    <td>{a.email}</td>
                                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '1px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span>{a.license_key}</span>
                                            {a.license_key && (
                                                <button
                                                    className="admin-btn"
                                                    style={{ padding: '2px 6px', fontSize: '8px' }}
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(a.license_key);
                                                        setCopiedId(a._id);
                                                        setTimeout(() => setCopiedId(null), 2000);
                                                    }}
                                                    title="Copy License Key"
                                                >
                                                    {copiedId === a._id ? 'COPIED!' : 'COPY'}
                                                </button>
                                            )}
                                        </div>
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
                                    <td>
                                        <button
                                            className="admin-btn"
                                            style={{
                                                padding: '4px 8px',
                                                fontSize: '10px',
                                                backgroundColor: a.is_active ? 'transparent' : 'var(--accent-color)',
                                                border: a.is_active ? '1px solid var(--border-color)' : 'none',
                                                color: a.is_active ? '#fff' : '#000',
                                            }}
                                            onClick={() => handleToggleStatus(a._id, a.is_active)}
                                        >
                                            {a.is_active ? 'DISABLE' : 'ENABLE'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminManageAgents;
