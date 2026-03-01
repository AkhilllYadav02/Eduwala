"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, BookOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CourseCardViewProps {
  course: {
    id: string;
    title: string;
    instructor: string;
    price: number;
    published: boolean;
    isFeatured?: boolean;
    thumbnail?: string;
    category?: string;
    _count?: {
      enrollments: number;
    };
  };
  onDelete: (id: string) => void;
}

export function CourseCard({ course, onDelete }: CourseCardViewProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-b-2 border-transparent hover:border-blue-200 group">
      {/* Thumbnail */}
      <div className="relative h-40 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden flex items-center justify-center">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt={course.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/80 to-purple-600/80">
            <BookOpen className="h-12 w-12 text-white/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Badge */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1">
          <Badge variant={course.published ? "default" : "secondary"} className="bg-white/20 backdrop-blur-sm border-white/30 text-white shadow-sm">
            {course.published ? "✓ Published" : "Draft"}
          </Badge>
          {course.isFeatured && (
            <Badge className="bg-amber-500/90 backdrop-blur-sm border-amber-600/30 text-white shadow-sm">
              ★ Featured
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <CardHeader className="p-3 pb-2">
        <h3 className="font-bold text-sm text-[#0F172A] line-clamp-2 min-h-[2.5rem] group-hover:text-blue-600 transition-colors">
          {course.title}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-muted-foreground font-medium truncate">
            By <span className="font-semibold">{course.instructor}</span>
          </span>
        </div>
      </CardHeader>

      {/* Stats */}
      <CardContent className="p-3 pt-1 space-y-2">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="px-2 py-1.5 rounded bg-blue-50 border border-blue-200">
            <div className="text-blue-600 font-bold text-sm">₹{course.price}</div>
            <div className="text-blue-500 text-[10px] font-medium">Price</div>
          </div>
          <div className="px-2 py-1.5 rounded bg-green-50 border border-green-200">
            <div className="text-green-600 font-bold text-sm">{course._count?.enrollments || 0}</div>
            <div className="text-green-500 text-[10px] font-medium">Enrolled</div>
          </div>
        </div>

        {course.category && (
          <div className="px-2 py-1 rounded bg-purple-50 border border-purple-200">
            <span className="text-purple-600 text-[10px] font-semibold">{course.category}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-1.5 pt-2 border-t border-gray-100">
          <Button
            size="sm"
            variant="ghost"
            className="flex-1 h-8 text-xs text-blue-600 hover:bg-blue-50"
            asChild
          >
            <Link href={`/admin/courses/${course.id}`}>
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 text-xs text-red-600 hover:bg-red-50 p-0"
            onClick={() => onDelete(course.id)}
            title="Delete course"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function CourseCardGrid({
  courses,
  onDelete,
}: {
  courses: CourseCardViewProps["course"][];
  onDelete: (id: string) => void;
}) {
  if (courses.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-100">
        <BookOpen className="h-12 w-12 text-gray-200 mx-auto mb-3" />
        <p className="text-gray-500 text-sm font-medium">No courses found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} onDelete={onDelete} />
      ))}
    </div>
  );
}