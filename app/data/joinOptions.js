export const TIERS = [
    { name: "Free", price: "$0", note: "Newsletter, program updates and spotlights. No end date, and no toolkit." },
    { name: "Ambassador", price: "$50", note: "The Ambassador Toolkit, member events, mentoring and introductions, for 12 months." },
    { name: "Ambassador Plus", price: "$75", note: "Everything in Ambassador, with early registration and priority requests, for 12 months." },
];

// Professors and staff use newhaven.edu, students unh.newhaven.edu.
const isNewHavenEmail = (email) => /@(unh\.)?newhaven\.edu$/i.test(email);

// What a tier costs this member. Ambassador is free for the University of New Haven,
// once the address is confirmed. The API has the same rule and decides.
export function priceFor(tierName, user) {
    if (tierName === "Ambassador" && user.emailVerified && isNewHavenEmail(user.email)) return "Free";
    return TIERS.find((tier) => tier.name === tierName).price;
}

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

// Shown under "List me on the Ambassador page." It has to name everything the page shows, because ticking the box is
// the member's permission to show it.
export const LISTING_HINT = "Optional. Your name, occupation (what you chose under \"I am a\") and employer, school or " +
    "organization will appear on the program website, where anyone can see them.";

// What the API calls each choice. The form shows the text on the left; the API stores the name on the right.
export const TIER_TO_API = {
    "Free": "FREE",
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
