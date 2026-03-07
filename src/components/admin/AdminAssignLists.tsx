import React, { useState, useEffect } from 'react';
import { assignListToAgent, getAssignments, unassignList } from '../../services/api';
import type { Agent, LeadListItem, Assignment } from '../../types/admin';
import AdminCurrentAssignments from './AdminCurrentAssignments';

interface AdminAssignListsProps {
    agents: Agent[];
    lists: LeadListItem[];
}

const AdminAssignLists: React.FC<AdminAssignListsProps> = ({ agents, lists }) => {
    const [selectedAgent, setSelectedAgent] = useState('');
    const [selectedList, setSelectedList] = useState('');
    const [assignMsg, setAssignMsg] = useState('');
    const [assignErr, setAssignErr] = useState('');
    const [assignments, setAssignments] = useState<Assignment[]>([]);

    useEffect(() => {
        loadAssignments();

        // Auto-refresh every 30 seconds
        const interval = setInterval(loadAssignments, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadAssignments = async () => {
        try {
            const res = await getAssignments();
            setAssignments(res.data.assignments);
        } catch (err) {
            console.error('Failed to load assignments:', err);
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
            loadAssignments();
        } catch (err: any) {
            setAssignErr(err.response?.data?.error || 'Assignment failed');
        }
    };

    const handleUnassign = async (id: string) => {
        if (!window.confirm('Are you sure you want to unassign this list?')) return;
        setAssignErr('');
        setAssignMsg('');
        try {
            await unassignList(id);
            setAssignMsg('List unassigned successfully');
            loadAssignments();
        } catch (err: any) {
            setAssignErr(err.response?.data?.error || 'Unassign failed');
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

            <AdminCurrentAssignments
                assignments={assignments}
                onUnassign={handleUnassign}
                onRefresh={loadAssignments}
            />
        </div>
    );
};

export default AdminAssignLists;
