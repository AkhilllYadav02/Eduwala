export interface MarketingTestimonial {
    name: string;
    role: string;
    text: string;
    rating: number;
    image: string;
}

export const defaultTestimonials: MarketingTestimonial[] = [
    {
        name: "Ronald Richards",
        role: "Marketing Coordinator",
        text: "The courses are well-structured and easy to follow. I learned so much in just a few weeks!",
        rating: 5,
        image: "/assets/avatars/user-1.jpg"
    },
    {
        name: "Annette Black",
        role: "Web Designer",
        text: "EduWala has been a game changer for my career. The instructors are top-notch.",
        rating: 5,
        image: "/assets/avatars/user-2.jpg"
    },
    {
        name: "Savannah Nguyen",
        role: "Nursing Assistant",
        text: "Flexible learning schedule allowed me to study while working full-time. Highly recommend!",
        rating: 4,
        image: "/assets/avatars/user-3.jpg"
    },
    {
        name: "Darlene Robertson",
        role: "Data Analyst",
        text: "The mentor sessions helped me build a portfolio and crack interviews in under three months.",
        rating: 5,
        image: "/assets/avatars/user-1.jpg"
    },
    {
        name: "Esther Howard",
        role: "Product Designer",
        text: "Practical assignments and strong peer support made it easy to stay consistent every week.",
        rating: 5,
        image: "/assets/avatars/user-2.jpg"
    }
];

