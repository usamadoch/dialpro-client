import React from 'react';

interface TabBarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    tabs?: string[];
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange, tabs }) => {
    const tabList = tabs || ['Leads', 'Callbacks', 'Summary', 'Settings'];

    return (
        <div className="tab-bar">
            {tabList.map((tab) => (
                <div
                    key={tab}
                    className={`tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => onTabChange(tab)}
                >
                    {tab}
                </div>
            ))}
        </div>
    );
};

export default TabBar;
