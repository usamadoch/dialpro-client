import React, { useState } from 'react';
import TabBar from './TabBar';
import LeadsTab from './LeadsTab';
import CallbacksTab from './CallbacksTab';
import SummaryTab from './SummaryTab';
import SettingsTab from './SettingsTab';

const ExtensionPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Leads');

    const renderTab = () => {
        switch (activeTab) {
            case 'Leads':
                return <LeadsTab />;
            case 'Callbacks':
                return <CallbacksTab />;
            case 'Summary':
                return <SummaryTab />;
            case 'Settings':
                return <SettingsTab />;
            default:
                return <LeadsTab />;
        }
    };

    return (
        <div className="ext-body">
            <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
            {renderTab()}
        </div>
    );
};

export default ExtensionPanel;
