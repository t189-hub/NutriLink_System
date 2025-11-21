import { CalendarConfig } from './types';

export const MEAL_PRICE = 65;

// Mock default calendar for "Next Semester" (e.g., Semester 2)
export const DEFAULT_CALENDAR: CalendarConfig = {
    semesterStart: '2024-02-12', // Example start
    semesterEnd: '2024-06-28',   // Example end
    holidays: [
        '2024-02-28', // Peace Memorial Day
        '2024-04-04', // Children's Day
        '2024-04-05', // Tomb Sweeping
        '2024-06-10', // Dragon Boat
    ]
};

export const SUBSIDY_CATEGORIES = [
    "低收",
    "中低收",
    "家變",
    "導師認定",
    "原住民",
    "殘障"
];

export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];