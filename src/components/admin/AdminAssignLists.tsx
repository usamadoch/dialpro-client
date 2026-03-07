import React, { useState } from 'react';
import { assignListToAgent } from '../../services/api';
import type { Agent, LeadListItem } from '../../types/admin';

interface AdminAssignListsProps {
    agents: Agent[];
    lists: LeadListItem[];
}

const AdminAssignLists: React.FC<AdminAssignListsProps> = ({ agents, lists }) => {
    const [selectedAgent, setSelectedAgent] = useState('');
    const [selectedList, setSelectedList] = useState('');
    const [assignMsg, setAssignMsg] = useState('');
    const [assignErr, setAssignErr] = useState('');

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

    return (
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
    );
};

export default AdminAssignLists;
