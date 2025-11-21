import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { DataManagement } from './pages/DataManagement';
import { FeeCalculation } from './pages/FeeCalculation';
import { Settings } from './pages/Settings';
import { Student } from './types';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [students, setStudents] = useState<Student[]>([]);

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return <Dashboard students={students} />;
            case 'data':
                return <DataManagement students={students} setStudents={setStudents} />;
            case 'financials':
                return <FeeCalculation students={students} />;
            case 'settings':
                return <Settings />;
            default:
                return <Dashboard students={students} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default App;