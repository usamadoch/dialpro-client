import React, { useState, useEffect } from 'react';
import { getSummary } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface SummaryData {
    date: string;
    total_dialed: number;
    answered: number;
    no_answer: number;
    voicemail: number;
    callbacks: number;
    not_interested: number;
    answer_rate: string;
}

const SummaryTab: React.FC = () => {
    const { user } = useAuth();
    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            setLoading(true);
            const res = await getSummary();
            setSummary(res.data);
        } catch (err) {
            console.error('Failed to fetch summary:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">LOADING SUMMARY...</div>;
    }

    return (
        <div className="fade-in">
            {/* Today's Session */}
            <div className="section">
                <div className="section-tag">Today&apos;s Session</div>
                <div className="stat-grid">
                    <div className="stat-card">
                        <div className="stat-num">{summary?.total_dialed || 0}</div>
                        <div className="stat-label">Total Dialed</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-num green">{summary?.answered || 0}</div>
                        <div className="stat-label">Answered</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-num blue">{summary?.callbacks || 0}</div>
                        <div className="stat-label">Callbacks Set</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-num purple">{summary?.not_interested || 0}</div>
                        <div className="stat-label">Not Interested</div>
                    </div>
                </div>

                {/* Conversion Rate */}
                <div className="conversion-box">
                    <div className="conversion-label">CONVERSION RATE</div>
                    <div className="conversion-bar-bg">
                        <div
                            className="conversion-bar-fill"
                            style={{ width: `${summary?.answer_rate || 0}%` }}
                        ></div>
                    </div>
                    <div className="conversion-value">
                        {summary?.answer_rate || '0.0'}% answer rate
                    </div>
                </div>
            </div>

            {/* License Info */}
            <div className="section" style={{ borderBottom: 'none' }}>
                <div className="section-tag">License</div>
                <div className="license-info">
                    <div>
                        <div className="license-details">Agent: {user?.name || 'Unknown'}</div>
                        <div className="license-device">
                            Device: {user?.device_id || 'Not registered'}
                        </div>
                    </div>
                    <span className="lead-badge badge-active">ACTIVE</span>
                </div>
                <div className="license-expiry">
                    License expires:{' '}
                    {user?.license_expiry
                        ? new Date(user.license_expiry).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                        })
                        : 'N/A'}{' '}
                    · 1 seat · 1 device
                </div>
            </div>
        </div>
    );
};

export default SummaryTab;
