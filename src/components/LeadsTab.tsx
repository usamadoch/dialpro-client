import React, { useState, useEffect } from 'react';
import { getLeads, logCall, updatePosition } from '../services/api';

interface Lead {
    _id: string;
    phone: string;
    name: string;
    company: string;
    location: string;
    extra_info: Record<string, any>;
    position: number;
    status: string;
}

interface AssignmentInfo {
    id: string;
    list_id: string;
    current_position: number;
}

const LeadsTab: React.FC = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [assignment, setAssignment] = useState<AssignmentInfo | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOutcome, setSelectedOutcome] = useState('');
    const [notes, setNotes] = useState('');
    const [callbackDate, setCallbackDate] = useState('');
    const [showDialer, setShowDialer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            setLoading(true);
            const res = await getLeads();
            setLeads(res.data.leads);
            setAssignment(res.data.assignment);
            if (res.data.assignment) {
                const pos = res.data.assignment.current_position - 1;
                setCurrentIndex(Math.min(pos, res.data.leads.length - 1));
            }
        } catch (err) {
            console.error('Failed to fetch leads:', err);
        } finally {
            setLoading(false);
        }
    };

    const currentLead = leads[currentIndex];

    const handleOutcome = async (outcome: string) => {
        setSelectedOutcome(outcome);
    };

    const handleCopy = () => {
        if (currentLead) {
            navigator.clipboard.writeText(currentLead.phone);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        }
    };

    const handleNext = async () => {
        if (!currentLead || !assignment) return;

        if (selectedOutcome) {
            setSaving(true);
            try {
                await logCall({
                    lead_id: currentLead._id,
                    list_id: assignment.list_id as string,
                    outcome: selectedOutcome,
                    notes,
                    callback_date: selectedOutcome === 'callback' ? callbackDate : undefined,
                });
            } catch (err) {
                console.error('Failed to log call:', err);
            }
            setSaving(false);
        }

        const nextIndex = Math.min(currentIndex + 1, leads.length - 1);
        setCurrentIndex(nextIndex);
        setSelectedOutcome('');
        setNotes('');
        setCallbackDate('');

        try {
            await updatePosition(assignment.id, nextIndex + 1);
        } catch (err) {
            console.error('Failed to update position:', err);
        }
    };

    const handlePrev = () => {
        setCurrentIndex(Math.max(currentIndex - 1, 0));
        setSelectedOutcome('');
        setNotes('');
        setCallbackDate('');
    };

    const handleSkip = () => {
        const nextIndex = Math.min(currentIndex + 1, leads.length - 1);
        setCurrentIndex(nextIndex);
        setSelectedOutcome('');
        setNotes('');
        setCallbackDate('');
    };

    if (loading) {
        return <div className="loading">LOADING LEADS...</div>;
    }

    if (leads.length === 0) {
        return (
            <div className="empty-state fade-in">
                <div style={{ fontSize: '24px', marginBottom: '10px' }}>📋</div>
                <div>No leads assigned yet</div>
                <div style={{ fontSize: '10px', color: '#444', marginTop: '4px' }}>
                    Contact your admin to get started
                </div>
            </div>
        );
    }

    // If not in dialer mode, show the lead list
    if (!showDialer) {
        return (
            <div className="fade-in">
                <div className="section">
                    <div className="section-tag">Your Leads ({leads.length})</div>
                    <button
                        className="dial-btn"
                        style={{ background: '#f0a500', fontSize: '11px', marginBottom: '10px' }}
                        onClick={() => setShowDialer(true)}
                    >
                        START SESSION →
                    </button>
                    <div className="leads-list">
                        {leads.map((lead, idx) => (
                            <div
                                className="lead-row"
                                key={lead._id}
                                onClick={() => {
                                    setCurrentIndex(idx);
                                    setShowDialer(true);
                                }}
                                style={{ cursor: 'pointer' }}
                            >
                                <span className="lead-idx">
                                    {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="lead-info">
                                    <div className="lead-row-name">
                                        {lead.name
                                            ? `${lead.name}${lead.company ? ` — ${lead.company}` : ''}`
                                            : lead.phone}
                                    </div>
                                    <div className="lead-row-num">
                                        {lead.name ? lead.phone : '— no extra info —'}
                                    </div>
                                </div>
                                <span
                                    className={`lead-badge ${lead.status === 'pending'
                                        ? 'badge-pending'
                                        : lead.status === 'callback'
                                            ? 'badge-callback'
                                            : 'badge-done'
                                        }`}
                                >
                                    {lead.status.toUpperCase().replace('_', ' ')}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Dialer view
    return (
        <div className="fade-in">
            {/* Current Lead */}
            <div className="section">
                <div className="section-tag">Current Lead</div>
                <span className="lead-counter">
                    Lead <strong>{String(currentIndex + 1).padStart(2, '0')}</strong> / {leads.length}
                </span>
                <div className="lead-card">
                    <div className="lead-name">
                        {currentLead?.name || currentLead?.phone || 'Unknown'}
                    </div>
                    <div className="lead-meta">
                        {currentLead?.company && (
                            <>
                                Company: <span>{currentLead.company}</span>
                                <br />
                            </>
                        )}
                        {currentLead?.location && (
                            <>
                                Location: <span>{currentLead.location}</span>
                                <br />
                            </>
                        )}
                        {currentLead?.extra_info &&
                            Object.keys(currentLead.extra_info).length > 0 &&
                            Object.entries(currentLead.extra_info).map(([key, value]) => (
                                <React.Fragment key={key}>
                                    {key}: <span>{String(value)}</span>
                                    <br />
                                </React.Fragment>
                            ))}
                    </div>
                </div>

                {/* Phone Number */}
                <div className="phone-display">
                    <div className="phone-number">{currentLead?.phone || 'N/A'}</div>
                    <button className="copy-btn" onClick={handleCopy}>
                        {copied ? 'COPIED!' : 'COPY'}
                    </button>
                </div>

                {/* Dial Button */}
                <button className="dial-btn">
                    <span>📞</span> CLICK TO DIAL
                </button>
            </div>

            {/* Outcome Buttons */}
            <div className="section">
                <div className="section-tag">Call Outcome</div>
                <div className="outcome-row">
                    {[
                        { key: 'answered', label: 'Answered', icon: '✓', cls: 'o-answered' },
                        { key: 'no_answer', label: 'No Answer', icon: '✕', cls: 'o-noanswer' },
                        { key: 'voicemail', label: 'Voicemail', icon: '📭', cls: 'o-voicemail' },
                        { key: 'callback', label: 'Callback', icon: '🔁', cls: 'o-callback' },
                        { key: 'not_interested', label: 'Not Int.', icon: '—', cls: 'o-notint' },
                    ].map((o) => (
                        <div
                            key={o.key}
                            className={`outcome-btn ${o.cls} ${selectedOutcome === o.key ? 'selected' : ''}`}
                            onClick={() => handleOutcome(o.key)}
                        >
                            {o.icon}
                            <br />
                            {o.label}
                        </div>
                    ))}
                </div>

                {/* Callback Date */}
                {selectedOutcome === 'callback' && (
                    <div className="callback-row" style={{ marginBottom: '10px' }}>
                        <input
                            type="date"
                            className="callback-input"
                            value={callbackDate}
                            onChange={(e) => setCallbackDate(e.target.value)}
                        />
                    </div>
                )}

                {/* Notes */}
                <textarea
                    className="notes-area"
                    placeholder="Write a note about this call... (auto-saved)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
            </div>

            {/* Navigation */}
            <div className="section" style={{ borderBottom: 'none' }}>
                <div className="nav-row">
                    <button className="prev-btn" onClick={handlePrev} disabled={currentIndex === 0}>
                        ← PREV
                    </button>
                    <button className="next-btn" onClick={handleNext} disabled={saving}>
                        {saving ? 'SAVING...' : 'NEXT LEAD →'}
                    </button>
                    <button className="skip-btn" onClick={handleSkip}>
                        SKIP
                    </button>
                </div>
            </div>

            {/* AI Suggestions */}
            <div className="ai-section">
                <div className="ai-tag">
                    <div className="ai-dot"></div>AI Live Suggestions
                </div>
                <div className="ai-suggestions">
                    <div className="ai-chip">
                        <span className="ai-num">1</span>"That makes sense, let me ask you something quick
                        about your current setup..."
                    </div>
                    <div className="ai-chip">
                        <span className="ai-num">2</span>"Totally understand, a lot of our clients said the
                        same thing before trying us..."
                    </div>
                    <div className="ai-chip">
                        <span className="ai-num">3</span>"No problem at all, can I follow up with you next
                        week instead?"
                    </div>
                </div>
            </div>

            {/* Back to list button */}
            <div style={{ padding: '12px 16px' }}>
                <button
                    className="prev-btn"
                    style={{ width: '100%', textAlign: 'center' }}
                    onClick={() => setShowDialer(false)}
                >
                    ← BACK TO LIST
                </button>
            </div>
        </div>
    );
};

export default LeadsTab;
