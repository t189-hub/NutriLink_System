import React from 'react';
import { Student, Category, LunchStatus, DietType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface DashboardProps {
    students: Student[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC<DashboardProps> = ({ students }) => {
    
    // Data Prep
    const totalStudents = students.length;
    const orderingLunch = students.filter(s => s.lunchStatus === LunchStatus.Yes).length;
    
    // Status Distribution
    const statusCounts = students.reduce((acc, curr) => {
        const cat = curr.category;
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Diet Distribution
    const dietCounts = students
        .filter(s => s.lunchStatus === LunchStatus.Yes)
        .reduce((acc, curr) => {
            const diet = curr.dietType === DietType.Meat ? '葷食' : '素食';
            acc[diet] = (acc[diet] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
    
    const dietData = Object.entries(dietCounts).map(([name, value]) => ({ name, value }));

    // After School
    const afterSchoolCount = students.filter(s => s.hasAfterSchool).length;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">總學生數 / 訂餐人數</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{totalStudents} / <span className="text-primary">{orderingLunch}</span></dd>
                        <p className="mt-2 text-sm text-gray-600">訂餐率: {totalStudents ? Math.round((orderingLunch/totalStudents)*100) : 0}%</p>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">課後班學生</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{afterSchoolCount}</dd>
                        <p className="mt-2 text-sm text-gray-600">佔比: {totalStudents ? Math.round((afterSchoolCount/totalStudents)*100) : 0}%</p>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">安心就學 (補助對象)</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">
                            {students.filter(s => s.category !== Category.General).length}
                        </dd>
                        <p className="mt-2 text-sm text-gray-600">需要特別關注退費計算</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">學生身分分佈 (補助依據)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={statusData} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={80} />
                                <Tooltip />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">飲食習慣統計 (葷/素)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dietData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {dietData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#ef4444' : '#10b981'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};