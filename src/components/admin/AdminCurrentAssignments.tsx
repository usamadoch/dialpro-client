import React from 'react';
import type { Assignment } from '../../types/admin';

interface AdminCurrentAssignmentsProps {
    assignments: Assignment[];
    onUnassign: (id: string) => void;
    onRefresh?: () => void;
}

const AdminCurrentAssignments: React.FC<AdminCurrentAssignmentsProps> = ({ assignments, onUnassign, onRefresh }) => {
    const [refreshing, setRefreshing] = React.useState(false);

    const handleRefresh = async () => {
        if (!onRefresh) return;
        setRefreshing(true);
        await onRefresh();
        setTimeout(() => setRefreshing(false), 500); // Simple visual feedback
    };

    // Group assignments by agent ID
    const groupedAssignments = assignments.reduce((acc, current) => {
        const agentId = current.user_id?._id || 'unassigned';
        if (!acc[agentId]) {
            acc[agentId] = {
                agentInfo: current.user_id,
                lists: []
            };
        }
        acc[agentId].lists.push(current);
        return acc;
    }, {} as Record<string, { agentInfo: any, lists: Assignment[] }>);

    return (
        <div className="fade-in">
            <div className="admin-header" style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Current Assignments</span>
                {onRefresh && (
                    <button
                        className={`admin-btn ${refreshing ? 'refreshing' : ''}`}
                        onClick={handleRefresh}
                        style={{ padding: '6px 12px', fontSize: '11px', backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)' }}
                        disabled={refreshing}
                    >
                        {refreshing ? 'REFRESHING...' : 'REFRESH PROGRESS'}
                    </button>
                )}
            </div>
            {assignments.length === 0 ? (
                <div className="empty-state">No active assignments</div>
            ) : (
                <div style={{ display: 'grid', gap: '20px' }}>
                    {Object.values(groupedAssignments).map(({ agentInfo, lists }, idx) => (
                        <div className="admin-card" key={agentInfo?._id || idx}>
                            <div style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ color: '#fff', fontSize: '15px', fontWeight: 600 }}>
                                    {agentInfo?.name || 'Unknown Agent'}
                                </div>
                                <div style={{ color: '#888', fontSize: '12px' }}>
                                    ({agentInfo?.email || 'N/A'})
                                </div>
                            </div>

                            <div style={{ display: 'grid', gap: '10px' }}>
                                {lists.map(a => (
                                    <div key={a._id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        padding: '12px',
                                        borderRadius: '6px'
                                    }}>
                                        <div>
                                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#ccc', marginBottom: '4px' }}>
                                                List: <strong style={{ color: '#fff' }}>{a.list_id?.list_name || 'Unknown List'}</strong>
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#888' }}>
                                                {a.list_id?.total_leads || 0} Total Leads · Assigned: {new Date(a.assigned_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '15px' }}>
                                            <div style={{ textAlign: 'left', fontSize: '11px', color: '#aaa', minWidth: '100px' }}>
                                                <div style={{ marginBottom: '3px' }}>
                                                    Status: {a.is_active ? <span style={{ color: '#4ade80' }}>Active</span> : <span style={{ color: '#f87171' }}>Inactive</span>}
                                                </div>
                                                <div>
                                                    Progress: <span style={{ color: '#fff' }}>{a.current_position} / {a.list_id?.total_leads || 0}</span>
                                                    {a.list_id?.total_leads && (
                                                        <span style={{
                                                            marginLeft: '8px',
                                                            color: (a.current_position / a.list_id.total_leads) >= 0.9 ? '#4ade80' : '#888',
                                                            fontSize: '10px',
                                                            fontWeight: (a.current_position / a.list_id.total_leads) >= 0.9 ? 700 : 400
                                                        }}>
                                                            ({Math.round((a.current_position / a.list_id.total_leads) * 100)}%)
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                className="admin-btn"
                                                style={{ backgroundColor: '#ef4444', padding: '6px 12px', fontSize: '11px', borderRadius: '4px', border: 'none' }}
                                                onClick={() => onUnassign(a._id)}
                                            >
                                                UNASSIGN
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminCurrentAssignments;
