export interface MarketingTestimonial {
    name: string;
    role: string;
    text: string;
    rating: number;
    image: string;
}

export const defaultTestimonials: MarketingTestimonial[] = [
    {
        name: "Riya Sharma",
        role: "Student",
        text: "EduWala helped me choose the right career path when I was confused after 12th. The guidance was clear and personalized.",
        rating: 5,
        image: "/assets/avatars/user-1.jpg"
    },
    {
        name: "Aman Verma",
        role: "Engineering Aspirant",
        text: "The expert mentors gave me clarity and confidence to prepare for my dream college. Highly recommended!",
        rating: 5,
        image: "/assets/avatars/user-2.jpg"
    },
    {
        name: "Neha Gupta",
        role: "Graduate Student",
        text: "From confusion to my first internship, EduWala supported me at every step. The guidance was practical and easy to follow.",
        rating: 5,
        image: "/assets/avatars/user-3.jpg"
    },
    {
        name: "Rahul Singh",
        role: "MBA Aspirant",
        text: "The one-on-one counseling made a huge difference. It felt truly personalized and aligned with my goals.",
        rating: 5,
        image: "/assets/avatars/user-4.jpg"
    }
];

