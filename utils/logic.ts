import { Grade, Student, CalendarConfig, Category, LunchStatus } from '../types';
import { MEAL_PRICE, SUBSIDY_CATEGORIES } from '../constants';

// Helper to parse date
const parseDate = (d: string) => new Date(d);

/**
 * Calculate the number of lunch days for a specific student based on rules.
 */
export const calculateDays = (
    student: Student,
    config: CalendarConfig
): { schoolDays: number; mealDays: number } => {
    let currentDate = parseDate(config.semesterStart);
    const endDate = parseDate(config.semesterEnd);
    const holidaySet = new Set(config.holidays);

    let schoolDays = 0;
    let mealDays = 0;

    while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayOfWeek = currentDate.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

        // Skip weekends and holidays for "School Days" count logic foundation
        const isHoliday = holidaySet.has(dateStr);
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        if (!isWeekend && !isHoliday) {
            schoolDays++;

            // Determine if this is a Meal Day for this student
            let isMealDay = false;

            // Logic Check: Only if they subscribed to lunch
            if (student.lunchStatus === LunchStatus.Yes) {
                // 1. Regular Rules
                const isRegularDay = checkRegularRule(student.grade, dayOfWeek);
                
                // 2. After School Rules
                const isAfterSchoolDay = student.hasAfterSchool && checkAfterSchoolRule(student.grade, dayOfWeek);

                // If either rule applies, they eat.
                // Note: "Usually students with after-school dining will also order meals on full-day class days."
                // The prompt implies additive logic. 
                if (isRegularDay || isAfterSchoolDay) {
                    isMealDay = true;
                }
            }

            if (isMealDay) {
                mealDays++;
            }
        }

        // Next day
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return { schoolDays, mealDays };
};

const checkRegularRule = (grade: Grade, dayOfWeek: number): boolean => {
    // 1-2: Tue (2)
    if (grade <= 2) return dayOfWeek === 2;
    // 3-4: Mon(1), Tue(2), Thu(4)
    if (grade <= 4) return [1, 2, 4].includes(dayOfWeek);
    // 5-6: Mon(1), Tue(2), Thu(4), Fri(5)
    return [1, 2, 4, 5].includes(dayOfWeek);
};

const checkAfterSchoolRule = (grade: Grade, dayOfWeek: number): boolean => {
    // 1-2: Mon, Wed, Thu, Fri
    if (grade <= 2) return [1, 3, 4, 5].includes(dayOfWeek);
    // 3-4: Wed, Fri
    if (grade <= 4) return [3, 5].includes(dayOfWeek);
    // 5-6: Wed
    return dayOfWeek === 3;
};

/**
 * Calculate Financials
 */
export const calculateFees = (
    student: Student, 
    schoolDays: number, 
    mealDays: number
) => {
    const isSubsidized = SUBSIDY_CATEGORIES.includes(student.category);
    
    // Cost of actual meals eaten
    const eatingCost = mealDays * MEAL_PRICE;

    let shouldPay = 0;
    let subsidyAmount = 0;
    let refundAmount = 0;

    if (isSubsidized) {
        // 安心就學 (Peace of Mind)
        // Grant = School Days * 65
        const maxGrant = schoolDays * MEAL_PRICE;
        subsidyAmount = maxGrant;
        shouldPay = 0; // They don't pay the school directly for meals
        
        // Refund = Grant - Actual Cost
        // Even if they didn't order (mealDays = 0), they get full refund per requirements.
        refundAmount = maxGrant - eatingCost;
        
        // Safety check: refund shouldn't be negative (though mathematically impossible here if mealDays <= schoolDays)
        if (refundAmount < 0) refundAmount = 0;

    } else {
        // General Student
        shouldPay = eatingCost;
        subsidyAmount = 0;
        refundAmount = 0;
    }

    return {
        shouldPay,
        subsidyAmount,
        refundAmount
    };
};