export interface Agent {
    _id: string;
    name: string;
    email: string;
    license_key: string;
    license_expiry: string;
    is_active: boolean;
    device_id: string;
}

export interface LeadListItem {
    _id: string;
    list_name: string;
    campaign_type: string;
    total_leads: number;
    created_at: string;
}

export interface Assignment {
    _id: string;
    user_id: { _id: string; name: string; email: string };
    list_id: { _id: string; list_name: string; total_leads: number };
    assigned_at: string;
    current_position: number;
    is_active: boolean;
}

export interface AgentSummary {
    _id: string;
    agent_name: string;
    agent_email: string;
    total_dialed: number;
    answered: number;
    callbacks: number;
    not_interested: number;
    answer_rate: number;
}
