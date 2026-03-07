import React from 'react';
import type { LeadListItem } from '../../types/admin';

interface AdminLeadListsProps {
    lists: LeadListItem[];
}

const AdminLeadLists: React.FC<AdminLeadListsProps> = ({ lists }) => {
    return (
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
    );
};

export default AdminLeadLists;
