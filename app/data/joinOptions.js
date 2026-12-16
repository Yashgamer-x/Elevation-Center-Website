export const TIERS = [
    { name: "Student", price: "Free", note: "School email required" },
    { name: "Ambassador", price: "$50", note: "12-month membership" },
    { name: "Ambassador Plus", price: "$75", note: "12-month membership" },
];

export const MEMBER_TYPES = [
    "Manufacturing employee",
    "Educator",
    "Student",
    "Retiree",
    "Service provider",
    "Other",
];

export const MENTOR_OPTIONS = [
    "Mentor students",
    "Speak at schools or events",
    "Introductions to other Ambassadors and manufacturers (networking)",
    "A short welcome conversation with the team",
];

export const MENTEE_OPTIONS = [
    "A mentor in manufacturing",
    "Learn about careers in manufacturing",
    "Introductions to other Ambassadors and manufacturers (networking)",
    "A short welcome conversation with the team",
];

// What the API calls each choice. The form shows the text on the left; the API stores the name on the right.
export const TIER_TO_API = {
    "Student": "STUDENT",
    "Ambassador": "AMBASSADOR",
    "Ambassador Plus": "AMBASSADOR_PLUS",
};

export const MEMBER_TYPE_TO_API = {
    "Manufacturing employee": "MANUFACTURING_EMPLOYEE",
    "Educator": "EDUCATOR",
    "Student": "STUDENT",
    "Retiree": "RETIREE",
    "Service provider": "SERVICE_PROVIDER",
    "Other": "OTHER",
};

export const OPTION_TO_API = {
    "Mentor students": "MENTOR_STUDENTS",
    "Speak at schools or events": "SPEAK_AT_SCHOOLS_OR_EVENTS",
    "Introductions to other Ambassadors and manufacturers (networking)": "NETWORKING",
    "A short welcome conversation with the team": "WELCOME_CONVERSATION",
    "A mentor in manufacturing": "FIND_A_MENTOR",
    "Learn about careers in manufacturing": "LEARN_ABOUT_CAREERS",
};
