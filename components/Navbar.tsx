import React, { useEffect, useState } from 'react';

interface NavbarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
    const [apiKeySet, setApiKeySet] = useState(false);

    useEffect(() => {
        if (process.env.API_KEY) {
            setApiKeySet(true);
        }
    }, []);

    const navItems = [
        { id: 'dashboard', label: '總覽儀表板', icon: '📊' },
        { id: 'data', label: '資料匯入/管理', icon: '📂' },
        { id: 'financials', label: '費用結算 & 報表', icon: '💰' },
        { id: 'settings', label: '系統設定', icon: '⚙️' },
    ];

    return (
        <nav className="bg-white shadow-md z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex">
                        <div className="flex-shrink-0 flex items-center">
                            <span className="text-2xl font-bold text-primary">NutriLink</span>
                            <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">校園版</span>
                        </div>
                        <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`${
                                        activeTab === item.id
                                            ? 'border-primary text-gray-900'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                                    } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
                                >
                                    <span className="mr-2">{item.icon}</span>
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center">
                        {apiKeySet ? (
                             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                AI Ready
                             </span>
                        ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                No API Key
                             </span>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};