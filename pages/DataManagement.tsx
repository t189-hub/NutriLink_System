import React, { useState, useRef } from 'react';
import { Student, Grade, Category, LunchStatus, DietType, MilkType, PaymentMethod } from '../types';
import * as XLSX from 'xlsx';

interface DataManagementProps {
    students: Student[];
    setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

export const DataManagement: React.FC<DataManagementProps> = ({ students, setStudents }) => {
    const [importType, setImportType] = useState<'basic' | 'survey' | 'afterschool' | 'status'>('basic');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Mock Data Generator
    const generateMockData = () => {
        const mockStudents: Student[] = [];
        const categories = Object.values(Category);
        
        for (let i = 1; i <= 50; i++) {
            const grade = Math.ceil(Math.random() * 6) as Grade;
            const isGeneral = Math.random() > 0.3; // 70% general
            const cat = isGeneral ? Category.General : categories[Math.floor(Math.random() * (categories.length - 1)) + 1];
            
            const hasLunch = Math.random() > 0.1;
            const hasAfterSchool = Math.random() > 0.7;

            // ID Generation: Year (3) + Seq (3). e.g., 113001
            const year = 114 - grade; 
            const id = `${year}${String(i).padStart(3, '0')}`;

            mockStudents.push({
                id: id,
                grade: grade,
                classNum: Math.ceil(Math.random() * 3),
                name: `學生${i}`,
                seatNo: i,
                category: cat,
                lunchStatus: hasLunch ? LunchStatus.Yes : LunchStatus.No,
                dietType: hasLunch ? (Math.random() > 0.9 ? DietType.Veg : DietType.Meat) : undefined,
                milkType: hasLunch ? (Math.random() > 0.8 ? MilkType.Fruit : MilkType.Milk) : undefined,
                paymentMethod: hasLunch ? PaymentMethod.Full : undefined,
                hasAfterSchool: hasAfterSchool,
                afterSchoolClass: hasAfterSchool ? `課後${grade}班` : undefined
            });
        }
        setStudents(mockStudents);
        alert("已生成 50 筆模擬資料！包含完整學籍、意願、身分與課後班資訊。");
    };

    // Download Excel Template Logic
    const downloadTemplate = () => {
        let headers: string[] = [];
        let exampleRow: (string | number)[] = [];
        let filename = "";

        switch (importType) {
            case 'basic':
                headers = ["學號", "年級", "班級", "姓名", "座號"];
                exampleRow = ["113001", 1, 1, "王小明", 1];
                filename = "1_學籍基本資料_模板.xlsx";
                break;
            case 'survey':
                headers = ["學號", "年級", "班級", "姓名", "座號", "訂餐(訂餐/不訂餐)", "葷素(M/V)", "牛奶日(Milk/F)", "繳費方式(全繳/分次繳)"];
                exampleRow = ["113001", 1, 1, "王小明", 1, "訂餐", "M", "Milk", "全繳"];
                filename = "2_午餐意願調查_模板.xlsx";
                break;
            case 'status':
                headers = ["學號", "姓名", "身分類別(低收/中低收/家變/導師認定/原住民/殘障)"];
                exampleRow = ["113001", "王小明", "低收"];
                filename = "3_特殊身分_模板(註冊組).xlsx";
                break;
            case 'afterschool':
                headers = ["上課學生學號", "年級", "班級", "姓名", "課後班別"];
                exampleRow = ["113001", 1, 1, "王小明", "課後A班"];
                filename = "4_課後班名單_模板(教學組).xlsx";
                break;
        }

        // Create workbook and worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
        XLSX.utils.book_append_sheet(wb, ws, "Template");
        
        // Write file
        XLSX.writeFile(wb, filename);
    };

    const getImportTitle = () => {
        switch (importType) {
            case 'basic': return '學籍基本資料';
            case 'survey': return '午餐意願調查';
            case 'status': return '特殊身分 (註冊組)';
            case 'afterschool': return '課後班名單 (教學組)';
            default: return '';
        }
    };

    // Excel File Upload Handling
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target?.result;
            if (data) {
                processExcel(data as ArrayBuffer);
            }
        };
        reader.readAsArrayBuffer(file);
        
        // Reset input
        event.target.value = '';
    };

    const processExcel = (buffer: ArrayBuffer) => {
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to array of arrays (header: 1) to mimic the previous CSV structure
        // raw: false attempts to format the data, but raw: true is often safer for IDs
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        // Skip header
        const dataRows = jsonData.slice(1);
        
        let updatedStudents = [...students];
        let processedCount = 0;

        dataRows.forEach(row => {
            if (row.length < 2) return; // Empty row check

            // Helper to safely get string value
            const getVal = (idx: number) => row[idx] !== undefined ? String(row[idx]).trim() : '';

            // Helper to find or create student
            const getOrCreateStudent = (id: string, name: string, grade: string, classNum: string, seatNo?: string): Student => {
                let s = updatedStudents.find(stu => stu.id === id);
                if (!s) {
                    s = {
                        id,
                        grade: parseInt(grade) as Grade || Grade.One,
                        classNum: parseInt(classNum) || 1,
                        name: name,
                        seatNo: parseInt(seatNo || '0') || 0,
                        category: Category.General,
                        lunchStatus: LunchStatus.No,
                        hasAfterSchool: false
                    };
                    updatedStudents.push(s);
                }
                return s;
            };

            try {
                // Logic based on Import Type
                if (importType === 'basic') {
                    // Header: 學號,年級,班級,姓名,座號
                    const id = getVal(0);
                    const grade = getVal(1);
                    const classNum = getVal(2);
                    const name = getVal(3);
                    const seatNo = getVal(4);

                    if (id) {
                        const s = getOrCreateStudent(id, name, grade, classNum, seatNo);
                        // Update basic info
                        s.grade = parseInt(grade) as Grade;
                        s.classNum = parseInt(classNum);
                        s.name = name;
                        s.seatNo = parseInt(seatNo);
                        processedCount++;
                    }

                } else if (importType === 'survey') {
                    // Header: 學號,年級,班級,姓名,座號,訂餐,葷素,牛奶,繳費
                    const id = getVal(0);
                    const grade = getVal(1);
                    const classNum = getVal(2);
                    const name = getVal(3);
                    const seatNo = getVal(4);
                    const statusStr = getVal(5);
                    const dietStr = getVal(6);
                    const milkStr = getVal(7);
                    const payStr = getVal(8);

                    if (id) {
                        const s = getOrCreateStudent(id, name, grade, classNum, seatNo);
                        
                        if (statusStr === '訂餐' || statusStr === 'Yes') s.lunchStatus = LunchStatus.Yes;
                        else if (statusStr === '不訂餐' || statusStr === 'No') s.lunchStatus = LunchStatus.No;

                        if (dietStr === 'M' || dietStr === '葷食') s.dietType = DietType.Meat;
                        else if (dietStr === 'V' || dietStr === '素食') s.dietType = DietType.Veg;

                        if (milkStr === 'Milk') s.milkType = MilkType.Milk;
                        else if (milkStr === 'F' || milkStr === '水果') s.milkType = MilkType.Fruit;

                        if (payStr === '全繳') s.paymentMethod = PaymentMethod.Full;
                        else if (payStr === '分次繳') s.paymentMethod = PaymentMethod.Split;

                        processedCount++;
                    }

                } else if (importType === 'status') {
                    // Header: 學號,姓名,身分類別
                    const id = getVal(0);
                    const name = getVal(1);
                    const catStr = getVal(2);

                    if (id) {
                        const s = updatedStudents.find(stu => stu.id === id);
                        if (s) {
                            const matchedCat = Object.values(Category).find(c => c === catStr);
                            if (matchedCat) s.category = matchedCat;
                            processedCount++;
                        } else {
                            console.warn(`無法更新身分：找不到學號 ${id}`);
                        }
                    }

                } else if (importType === 'afterschool') {
                    // Header: 上課學生學號,年級,班級,姓名,課後班別
                    const id = getVal(0);
                    const grade = getVal(1);
                    const classNum = getVal(2);
                    const name = getVal(3);
                    const className = getVal(4);

                    if (id) {
                        const s = getOrCreateStudent(id, name, grade, classNum);
                        s.hasAfterSchool = true;
                        s.afterSchoolClass = className;
                        processedCount++;
                    }
                }
            } catch (e) {
                console.error("Error parsing row:", row, e);
            }
        });

        setStudents(updatedStudents);
        alert(`匯入成功！已處理 ${processedCount} 筆資料。`);
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="space-y-6">
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">資料匯入中心</h3>
                    <div className="mt-2 max-w-xl text-sm text-gray-500">
                        <p>請依序匯入各部門提供的資料檔案 (.xlsx)。學號為唯一索引鍵。</p>
                    </div>
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                         <button
                            onClick={() => setImportType('basic')}
                            className={`inline-flex justify-center items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium ${importType === 'basic' ? 'border-primary text-primary bg-green-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                        >
                            1. 學籍基本資料
                        </button>
                        <button
                            onClick={() => setImportType('survey')}
                            className={`inline-flex justify-center items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium ${importType === 'survey' ? 'border-primary text-primary bg-green-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                        >
                            2. 午餐意願調查 (網站)
                        </button>
                        <button
                            onClick={() => setImportType('status')}
                            className={`inline-flex justify-center items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium ${importType === 'status' ? 'border-primary text-primary bg-green-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                        >
                            3. 特殊身分 (註冊組)
                        </button>
                        <button
                            onClick={() => setImportType('afterschool')}
                            className={`inline-flex justify-center items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium ${importType === 'afterschool' ? 'border-primary text-primary bg-green-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'}`}
                        >
                            4. 課後班名單 (教學組)
                        </button>
                    </div>
                    
                    <div className="mt-6 bg-gray-50 p-8 rounded-md border-2 border-dashed border-gray-300 flex flex-col items-center justify-center">
                        <svg className="mx-auto h-12 w-12 text-green-600" stroke="currentColor" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-600 text-center">
                            目前選擇：<span className="font-bold text-gray-900">{getImportTitle()}</span>
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            支援 Excel 檔案 (.xlsx)
                        </p>
                        
                        <div className="mt-6 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                            <button 
                                onClick={downloadTemplate}
                                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                            >
                                <svg className="mr-2 -ml-1 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                下載 Excel 空白模板
                            </button>
                            
                            <input 
                                type="file" 
                                accept=".xlsx" 
                                ref={fileInputRef} 
                                onChange={handleFileUpload} 
                                className="hidden" 
                            />

                            <button 
                                onClick={triggerFileInput}
                                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                            >
                                <svg className="mr-2 -ml-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m-4 4v12" />
                                </svg>
                                上傳 Excel
                            </button>

                            <button onClick={generateMockData} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-secondary hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                ✨ 生成全校模擬資料 (Demo)
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white shadow sm:rounded-lg overflow-hidden">
                 <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">學生資料總表</h3>
                    <span className="text-sm text-gray-500">共 {students.length} 筆</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">學號</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">班級</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">姓名</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">午餐</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">飲食</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">身分</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">課後班</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {students.slice(0, 20).map((student) => (
                                <tr key={student.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.grade}年{student.classNum}班 {student.seatNo}號</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${student.lunchStatus === LunchStatus.Yes ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {student.lunchStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {student.lunchStatus === LunchStatus.Yes ? `${student.dietType === DietType.Meat ? '葷' : '素'}/${student.milkType === MilkType.Milk ? '乳' : '果'}` : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${student.category === Category.General ? 'bg-gray-100 text-gray-800' : 'bg-purple-100 text-purple-800'}`}>
                                            {student.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {student.hasAfterSchool ? '有' : '-'}
                                    </td>
                                </tr>
                            ))}
                            {students.length > 20 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">... 還有 {students.length - 20} 筆資料</td>
                                </tr>
                            )}
                            {students.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500">暫無資料，請使用上方模擬資料生成</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};