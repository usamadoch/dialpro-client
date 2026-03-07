import React, { useState } from 'react';
import { registerAgent } from '../../services/api';
import type { Agent } from '../../types/admin';

interface AdminManageAgentsProps {
    agents: Agent[];
    onAgentCreated: () => void;
}

const AdminManageAgents: React.FC<AdminManageAgentsProps> = ({ agents, onAgentCreated }) => {
    const [newAgent, setNewAgent] = useState({
        name: '',
        email: '',
        password: '',
        license_key: '',
        license_expiry: '',
    });
    const [createMsg, setCreateMsg] = useState('');
    const [createErr, setCreateErr] = useState('');

    const handleCreateAgent = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateErr('');
        setCreateMsg('');

        try {
            await registerAgent(newAgent);
            setCreateMsg('Agent created successfully');
            setNewAgent({ name: '', email: '', password: '', license_key: '', license_expiry: '' });
            onAgentCreated();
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
    );
};

export default AdminManageAgents;
