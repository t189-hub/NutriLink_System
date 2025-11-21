export enum Grade {
    One = 1,
    Two = 2,
    Three = 3,
    Four = 4,
    Five = 5,
    Six = 6
}

export enum Category {
    General = "普生",
    LowIncome = "低收",
    MidLowIncome = "中低收",
    FamilyCrisis = "家變",
    TeacherCertified = "導師認定",
    Indigenous = "原住民",
    Disabled = "殘障"
}

export enum DietType {
    Meat = "M", // 葷食
    Veg = "V"   // 素食
}

export enum MilkType {
    Milk = "Milk",
    Fruit = "F" // 牛奶換水果
}

export enum PaymentMethod {
    Full = "全繳",
    Split = "分次繳"
}

export enum LunchStatus {
    Yes = "訂餐",
    No = "不訂餐"
}

export interface Student {
    id: string; // 學號 (Unique, 6 digits)
    grade: Grade;
    classNum: number;
    name: string;
    seatNo: number;
    category: Category;
    
    // Survey Data
    lunchStatus: LunchStatus;
    dietType?: DietType;
    milkType?: MilkType;
    paymentMethod?: PaymentMethod;

    // After School Data
    hasAfterSchool: boolean;
    afterSchoolClass?: string;
}

export interface CalculationResult {
    studentId: string;
    totalSchoolDays: number; // For subsidy calculation
    actualMealDays: number;  // Days they actually eat
    unitPrice: number;
    
    shouldPay: number;       // Amount to pay to school
    subsidyAmount: number;   // Government provided
    refundAmount: number;    // To return to student (Subsidy - Eaten Cost)
}

export interface CalendarConfig {
    semesterStart: string;
    semesterEnd: string;
    holidays: string[]; // ISO date strings YYYY-MM-DD
}