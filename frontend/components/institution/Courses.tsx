"use client";

import { BookOpen } from "lucide-react";

const Courses = ({ courses }: { courses: any[] }) => {
    if (!courses || courses.length === 0) {
        return null;
    }

    return (
        <section id="courses" className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Courses Offered</h2>
            <div className="grid md:grid-cols-2 gap-6">
                {courses.map((course) => (
                    <div key={course.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                        <h3 className="font-bold text-lg text-primary">{course.name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                            <span>Duration: {course.duration}</span>
                            <span>Mode: {course.mode}</span>
                        </div>
                        <p className="text-sm text-slate-600">Eligibility: {course.eligibility}</p>
                        <div className="font-bold text-lg">₹{course.fees}</div>
                        <button className="w-full bg-primary text-white rounded-lg py-2 font-semibold hover:bg-primary/90">Apply Now</button>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Courses;