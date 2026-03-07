import React, { useState, useEffect } from 'react';
import { getAllSummary } from '../../services/api';
import type { AgentSummary } from '../../types/admin';

const AdminSummary: React.FC = () => {
    const [summaryData, setSummaryData] = useState<AgentSummary[]>([]);
    const [summaryDate, setSummaryDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        loadSummary();
    }, [summaryDate]);

    const loadSummary = async () => {
        try {
            const res = await getAllSummary(summaryDate);
            setSummaryData(res.data.summary);
        } catch (err) {
            console.error(err);
        }
    };

    return (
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
    );
};

export default AdminSummary;
