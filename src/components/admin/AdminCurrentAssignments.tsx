import React from 'react';
import type { Assignment } from '../../types/admin';

interface AdminCurrentAssignmentsProps {
    assignments: Assignment[];
    onUnassign: (id: string) => void;
}

const AdminCurrentAssignments: React.FC<AdminCurrentAssignmentsProps> = ({ assignments, onUnassign }) => {
    return (
        <div className="fade-in">
            <div className="admin-header" style={{ marginTop: '40px' }}>Current Assignments</div>
            {assignments.length === 0 ? (
                <div className="empty-state">No active assignments</div>
            ) : (
                <div style={{ display: 'grid', gap: '15px' }}>
                    {assignments.map(a => (
                        <div className="admin-card" key={a._id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ color: '#fff', fontSize: '14px', fontWeight: 600, marginBottom: '4px' }}>
                                        {a.user_id?.name || 'Unknown Agent'} ({a.user_id?.email || 'N/A'})
                                    </div>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#888' }}>
                                        Assigned List: <strong style={{ color: '#fff' }}>{a.list_id?.list_name || 'Unknown List'}</strong>
                                        {' '}· {a.list_id?.total_leads || 0} Total Leads
                                    </div>
                                    <button
                                        className="admin-btn"
                                        style={{ marginTop: '10px', backgroundColor: '#cc3333', padding: '6px 12px', fontSize: '12px' }}
                                        onClick={() => onUnassign(a._id)}
                                    >
                                        UNASSIGN
                                    </button>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '11px', color: '#666' }}>
                                    <div>Status: {a.is_active ? <span style={{ color: '#0f0' }}>Active</span> : <span style={{ color: '#f00' }}>Inactive</span>}</div>
                                    <div>Position: {a.current_position} / {a.list_id?.total_leads || 0}</div>
                                    <div>Assigned: {new Date(a.assigned_at).toLocaleDateString()}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminCurrentAssignments;
