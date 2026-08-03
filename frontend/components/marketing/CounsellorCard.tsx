import React from 'react';
import Image from 'next/image';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, GraduationCap, Linkedin, CheckCircle2, ArrowRight } from "lucide-react";
import Link from 'next/link';

interface CounsellorProps {
  name?: string;
  title?: string;
  imageUrl?: string;
  rating?: number;
  studentsGuided?: string;
  expertise?: string[];
  linkedInUrl?: string;
  available?: boolean;
}

export function CounsellorCard({
  name = "Rahul Sharma",
  title = "Senior Career Counsellor",
  imageUrl = "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=400&fit=crop&q=80",
  rating = 4.9,
  studentsGuided = "500+",
  expertise = ["MBA", "MS AI/ML"],
  linkedInUrl = "#",
  available = true,
}: CounsellorProps) {
  return (
    <Card className="group relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:shadow-lg w-[480px] flex-shrink-0 mx-4">
      {/* Decorative Background Elements */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-gradient-to-br from-primary/5 to-accent/5 blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-0" />
      
      <CardContent className="p-5 relative z-10 flex flex-row items-center gap-5">
        
        {/* Left Side: Profile Image */}
        <div className="relative flex-shrink-0">
          <div className="relative h-28 w-28 overflow-hidden rounded-xl shadow-sm border border-gray-50">
            <Image 
              src={imageUrl} 
              alt={name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          </div>
          {available && (
            <div className="absolute -bottom-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-green-500 shadow-sm" title="Available Today">
               <span className="absolute inset-0 rounded-full animate-ping bg-green-400 opacity-75" />
               <CheckCircle2 className="h-3.5 w-3.5 text-white relative z-10" />
            </div>
          )}
        </div>

        {/* Right Side: Details */}
        <div className="flex flex-col flex-grow text-left">
          
          <div className="flex justify-between items-start mb-1">
            <div>
              <h3 className="text-lg font-normal tracking-tight text-gray-900 group-hover:text-primary transition-colors line-clamp-1">
                {name}
              </h3>
              <p className="text-xs font-semibold text-primary/80 line-clamp-1">
                {title}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-[11px] font-normal text-gray-600 mb-3">
            <div className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span>{rating}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-blue-500" />
              <span>{studentsGuided} Guided</span>
            </div>
          </div>

          {/* Expertise */}
          {expertise && expertise.length > 0 && (
            <div className="text-[10px] font-normal text-gray-600 bg-gray-50 px-2 py-1 rounded-md self-start mb-4 border border-gray-100">
              {expertise.join(" | ")}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
            {linkedInUrl && (
              <Link href={linkedInUrl} target="_blank" className="flex items-center gap-1.5 text-[11px] font-normal text-blue-600 hover:text-blue-700 transition-colors">
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </Link>
            )}
            
            <Button size="sm" className="h-8 rounded-lg bg-primary text-white font-normal text-[11px] hover:bg-primary/90 px-4 group-hover:shadow-md transition-all">
              Book Now
            </Button>
          </div>

        </div>
      </CardContent>
    </Card>
  );
}
