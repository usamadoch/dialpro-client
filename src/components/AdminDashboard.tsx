import React, { useState, useEffect } from 'react';
import { getAgents, getLeadLists } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Agent, LeadListItem } from '../types/admin';

// Import subcomponents
import AdminUploadLeads from './admin/AdminUploadLeads';
import AdminAssignLists from './admin/AdminAssignLists';
import AdminManageAgents from './admin/AdminManageAgents';
import AdminLeadLists from './admin/AdminLeadLists';
import AdminSummary from './admin/AdminSummary';

const AdminDashboard: React.FC = () => {
    const { logout } = useAuth();
    const [activeSection, setActiveSection] = useState('upload');
    const [agents, setAgents] = useState<Agent[]>([]);
    const [lists, setLists] = useState<LeadListItem[]>([]);

    useEffect(() => {
        loadAgents();
        loadLists();
    }, []);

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
                {activeSection === 'upload' && <AdminUploadLeads onUploadSuccess={loadLists} />}
                {activeSection === 'assign' && <AdminAssignLists agents={agents} lists={lists} />}
                {activeSection === 'agents' && <AdminManageAgents agents={agents} onAgentCreated={loadAgents} />}
                {activeSection === 'lists' && <AdminLeadLists lists={lists} />}
                {activeSection === 'summary' && <AdminSummary />}
            </div>
        </div>
    );
};

export default AdminDashboard;

