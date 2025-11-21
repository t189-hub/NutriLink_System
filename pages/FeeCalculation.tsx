import React, { useMemo, useState } from 'react';
import { Student, CalendarConfig, CalculationResult, Category } from '../types';
import { DEFAULT_CALENDAR, MEAL_PRICE } from '../constants';
import { calculateDays, calculateFees } from '../utils/logic';
import { generateAnalysisReport } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import * as XLSX from 'xlsx';

interface FeeCalculationProps {
    students: Student[];
}

export const FeeCalculation: React.FC<FeeCalculationProps> = ({ students }) => {
    const [calendar, setCalendar] = useState<CalendarConfig>(DEFAULT_CALENDAR);
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiReport, setAiReport] = useState<string | null>(null);

    // Handle date changes
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCalendar(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Real-time heavy calculation memoized
    const calculations: CalculationResult[] = useMemo(() => {
        return students.map(student => {
            const { schoolDays, mealDays } = calculateDays(student, calendar);
            const financials = calculateFees(student, schoolDays, mealDays);
            return {
                studentId: student.id,
                totalSchoolDays: schoolDays,
                actualMealDays: mealDays,
                unitPrice: MEAL_PRICE,
                ...financials
            };
        });
    }, [students, calendar]);

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        const report = await generateAnalysisReport(students, calculations);
        setAiReport(report);
        setIsGenerating(false);
    };

    const exportToExcel = () => {
        if (calculations.length === 0) {
            alert("目前無計算資料可匯出");
            return;
        }

        // Transform data for Excel
        const dataForExcel = calculations.map(calc => {
            const student = students.find(s => s.id === calc.studentId);
            return {
                "學號": calc.studentId,
                "姓名": student?.name || '',
                "年級": student?.grade,
                "班級": student?.classNum,
                "座號": student?.seatNo,
                "身分": student?.category,
                "用餐狀態": student?.lunchStatus,
                "上課天數(補助依據)": calc.totalSchoolDays,
                "實際用餐天數": calc.actualMealDays,
                "餐費單價": calc.unitPrice,
                "應繳金額": calc.shouldPay,
                "補助金額(安心就學)": calc.subsidyAmount,
                "應退金額": calc.refundAmount
            };
        });

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(dataForExcel);
        XLSX.utils.book_append_sheet(wb, ws, "費用結算總表");
        
        const filename = `費用結算總表_${calendar.semesterStart}_至_${calendar.semesterEnd}.xlsx`;
        XLSX.writeFile(wb, filename);
    };

    const totalRefund = calculations.reduce((acc, curr) => acc + curr.refundAmount, 0);
    const totalCollect = calculations.reduce((acc, curr) => acc + curr.shouldPay, 0);

    // Filter for specific view: only subsidized students for verification
    const subsidizedCalculations = calculations.filter(c => {
        const student = students.find(s => s.id === c.studentId);
        return student && student.category !== Category.General;
    });

    return (
        <div className="space-y-6">
            {/* Calendar Settings / Date Range Picker */}
            <div className="bg-white shadow sm:rounded-lg p-6">
                <div className="border-b border-gray-200 pb-4 mb-4 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-medium text-gray-900">費用結算區間設定</h3>
                        <p className="text-sm text-gray-500">請選擇計算餐費與退費的日期範圍</p>
                    </div>
                    <div className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                        區間內預設停餐日: {calendar.holidays.length} 天
                    </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="semesterStart" className="block text-sm font-medium text-gray-700 mb-1">開始日期</label>
                        <input
                            type="date"
                            name="semesterStart"
                            id="semesterStart"
                            value={calendar.semesterStart}
                            onChange={handleDateChange}
                            className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                        />
                    </div>
                    <div>
                        <label htmlFor="semesterEnd" className="block text-sm font-medium text-gray-700 mb-1">結束日期</label>
                        <input
                            type="date"
                            name="semesterEnd"
                            id="semesterEnd"
                            value={calendar.semesterEnd}
                            onChange={handleDateChange}
                            className="shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-gray-300 rounded-md px-3 py-2 border"
                        />
                    </div>
                </div>
            </div>

            {/* AI Report Section */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 shadow sm:rounded-lg border border-indigo-100">
                 <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium text-indigo-900 flex items-center">
                        <span className="mr-2">🤖</span> AI 智慧財務分析
                    </h3>
                    <div className="mt-4">
                        {!aiReport && !isGenerating && (
                            <button 
                                onClick={handleGenerateReport}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                            >
                                生成本學期結算報告
                            </button>
                        )}
                        {isGenerating && (
                            <div className="flex items-center space-x-2 text-indigo-600">
                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Gemini 正在分析財務數據中...</span>
                            </div>
                        )}
                        {aiReport && (
                            <div className="prose prose-indigo bg-white p-4 rounded-lg shadow-sm max-w-none">
                                <ReactMarkdown>{aiReport}</ReactMarkdown>
                                <button 
                                    onClick={() => setAiReport(null)}
                                    className="mt-4 text-xs text-gray-500 hover:text-indigo-500"
                                >
                                    重置報告
                                </button>
                            </div>
                        )}
                    </div>
                 </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">應收餐費總額</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">${totalCollect.toLocaleString()}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">安心就學應退款項</dt>
                        <dd className="mt-1 text-3xl font-semibold text-red-600">${totalRefund.toLocaleString()}</dd>
                        <p className="text-xs text-gray-500 mt-1">包含未訂餐全額退費</p>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg flex flex-col justify-center items-center">
                     <button 
                        onClick={exportToExcel}
                        className="w-full h-full flex flex-col items-center justify-center text-primary hover:bg-gray-50 transition"
                    >
                        <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span className="font-medium">匯出繳費/退費總表 (Excel)</span>
                     </button>
                </div>
            </div>

            {/* Detailed Table (Subsidy Focus) */}
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">安心就學退費明細 (預覽)</h3>
                    <p className="mt-1 text-sm text-gray-500">僅顯示符合補助資格學生。公式：(上課天數 × 65) - (實際用餐天數 × 65)</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">學號/姓名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">身分</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">上課天數(補助)</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">用餐天數(扣除)</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">補助總額</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">實吃金額</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-red-600 uppercase tracking-wider">應退金額</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {subsidizedCalculations.length > 0 ? subsidizedCalculations.map((calc) => {
                                const student = students.find(s => s.id === calc.studentId);
                                return (
                                    <tr key={calc.studentId}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {student?.id} <br/> <span className="text-gray-500 font-normal">{student?.name}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student?.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{calc.totalSchoolDays}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">{calc.actualMealDays}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">${calc.subsidyAmount.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">${(calc.actualMealDays * calc.unitPrice).toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-red-600 text-right">${calc.refundAmount.toLocaleString()}</td>
                                    </tr>
                                );
                            }) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500">無符合補助資格學生資料</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};