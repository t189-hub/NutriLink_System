import { GoogleGenAI } from "@google/genai";
import { CalculationResult, Student } from "../types";

export const generateAnalysisReport = async (
    students: Student[],
    calculations: CalculationResult[]
): Promise<string> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return "API Key not set.";

    const ai = new GoogleGenAI({ apiKey });

    // Summarize data for the prompt to avoid token limits if list is huge
    const totalStudents = students.length;
    const totalSubsidized = students.filter(s => calculations.find(c => c.studentId === s.id)?.subsidyAmount || 0 > 0).length;
    const totalRefund = calculations.reduce((acc, curr) => acc + curr.refundAmount, 0);
    const totalCollections = calculations.reduce((acc, curr) => acc + curr.shouldPay, 0);
    
    const prompt = `
    作為國小營養午餐資深管理員，請根據以下數據生成一份簡潔的「期末財務與用餐分析報告」：
    
    數據摘要：
    - 總學生數: ${totalStudents}
    - 補助學生數 (安心就學): ${totalSubsidized}
    - 預計收取餐費總額: $${totalCollections}
    - 預計退還補助款總額: $${totalRefund}
    
    請分析：
    1. 財務概況（收入與退費）
    2. 補助比例與對預算的影響
    3. 給行政團隊的建議（例如：針對退費過高的提醒）
    
    請用專業、條理分明的語氣。
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "無法生成報告";
    } catch (error) {
        console.error("Gemini Error", error);
        return "AI 服務暫時無法使用，請檢查 API Key 或稍後再試。";
    }
};