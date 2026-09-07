'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Star, Clock, BookOpen, User } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { resolveImageUrl } from '@/utils/image';
import { useEffect, useState, useMemo } from 'react';
import publicService from '@/services/public.service';
import { Skeleton } from '@/components/ui/skeleton';
import { useGsapFadeUp, useGsapStagger } from '@/hooks/useGsapAnimation';
import { ICourse } from '@/types/course';

export function FeaturedCourses({
  initialCourses,
}: {
  initialCourses?: ICourse[];
}) {
  const initialFiltered = useMemo(
    () => initialCourses?.filter(c => c.title !== 'General Inquiry / Institutional Programs') || [],
    [initialCourses]
  );
  const [courses, setCourses] = useState<ICourse[]>(initialFiltered);
  const [loading, setLoading] = useState<boolean>(initialFiltered.length === 0);
  const [activeTab, setActiveTab] = useState('All Courses');
  const [categoryNames, setCategoryNames] = useState<string[]>([]);

  // GSAP Hooks
  const headerRef = useGsapFadeUp();
  const gridRef = useGsapStagger(0.1);

  useEffect(() => {
    if (initialCourses && initialCourses.length > 0) {
      const filtered = initialCourses.filter(
        c => c.title !== 'General Inquiry / Institutional Programs'
      );
      setCourses(filtered);
      setLoading(false);
    }
  }, [initialCourses]);

  useEffect(() => {
    publicService.getCategories()
      .then((data) => {
        if (Array.isArray(data)) setCategoryNames(data.map((c: any) => c.name));
      })
      .catch(() => {});

    if (initialCourses && initialCourses.length > 0) {
      setLoading(false);
      return;
    }

    const fetchCourses = async () => {
      setLoading(true);
      try {
        const data = await publicService.getFeaturedCourses();
        if (Array.isArray(data)) {
          const filtered = data.filter(
            (course) => course.published && (course.isApproved ?? true) && course.title !== 'General Inquiry / Institutional Programs',
          );
          setCourses(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch courses', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const categories = useMemo(() => {
    const courseCategories = Array.from(new Set(courses.map((c) => c.category).filter(Boolean)));
    if (categoryNames.length === 0) {
      return ['All Courses', ...courseCategories];
    }
    const populated = categoryNames.filter((name) => courseCategories.includes(name));
    const extra = courseCategories.filter((name) => !categoryNames.includes(name));
    return ['All Courses', ...populated, ...extra];
  }, [courses, categoryNames]);

  const filteredCourses = useMemo(() => {
    if (activeTab === 'All Courses') return courses;
    return courses.filter((c) => c.category === activeTab);
  }, [courses, activeTab]);

  return (
    <section className="py-12 md:py-16 bg-gray-50 relative overflow-hidden">
      <div className="container relative z-10">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-10 space-y-4">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold tracking-wide">
            <Star className="h-3 w-3 fill-indigo-500 text-indigo-500" />
            FEATURED COURSES
          </div>

          <h2 className="text-3xl md:text-4xl font-normal text-gray-900 tracking-tight">
            Your Path to Mastery Starts Here
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
            Handpicked courses designed to equip you with in-demand skills and
            accelerate your career. Find the perfect fit and start learning today.
          </p>

          {/* Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {loading
              ? [1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-10 w-32 rounded-full" />
                ))
              : categories.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                      activeTab === tab
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                        : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
          </div>
        </div>

        {/* Course Grid — 3 columns matching screenshot */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-52 w-full rounded-xl" />
                <div className="space-y-2 px-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-full py-20 text-center space-y-3">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-normal text-gray-800">No courses found</h3>
              <p className="text-gray-400 text-sm">Try selecting a different category.</p>
            </div>
          ) : (
            filteredCourses.slice(0, 8).map((course) => (
              <Card
                key={course.id}
                className="group border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 rounded-xl overflow-hidden bg-white flex flex-col h-full"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden bg-gray-100">
                  {/* SELF-PACED badge */}
                  <div className="absolute top-3 left-3 z-10 bg-indigo-600 text-white px-2.5 py-1 rounded-md text-[10px] font-normal uppercase tracking-wider">
                    SELF-PACED
                  </div>

                  <Image
                    src={resolveImageUrl(
                      course.thumbnail,
                      '/assets/student-hero-v1.png',
                    )}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                {/* Card Body */}
                <CardContent className="p-5 flex-1 flex flex-col gap-4">
                  {/* Title */}
                  <Link href={`/courses/${course.id}`} className="block">
                    <h3 className="font-normal text-gray-900 text-lg leading-snug line-clamp-2 hover:text-indigo-600 transition-colors">
                      {course.title}
                    </h3>
                  </Link>

                  {/* Instructor */}
                  <div className="flex items-center gap-2 text-sm text-gray-500 border-t border-dashed border-gray-100 pt-3 mt-auto">
                    <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <span className="truncate">
                      {course.instructor || 'Industry Experts'}
                    </span>
                  </div>
                </CardContent>

                {/* Card Footer */}
                <CardFooter className="px-5 pb-5 pt-0 flex items-center justify-between">
                  <div className="font-normal text-xl text-indigo-600">
                    ₹{course.price}
                  </div>
                  <Link href={`/courses/${course.id}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full h-9 px-5 text-sm font-semibold border-gray-200 text-gray-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
                    >
                      Join Now →
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))
          )}
        </div>

        {/* View All Courses */}
        {!loading && (
          <div className="mt-12 text-center">
            <Link href="/courses">
              <Button
                variant="outline"
                className="rounded-full px-8 h-11 border-gray-300 text-gray-700 font-semibold text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm"
              >
                View All Courses →
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
