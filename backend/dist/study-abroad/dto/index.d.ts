export declare class CreateStudyAbroadLeadDto {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    preferredDestination?: string;
    currentEducation?: string;
    targetExam?: string;
    budget?: string;
    interestedIn?: string;
    preferredCountries?: string[];
}
export declare class UpdateStudyAbroadLeadDto {
    firstName?: string;
    lastName?: string;
    status?: string;
    assignedTo?: string;
    notes?: string;
    preferredCountries?: string[];
    interestedIn?: string;
    lastFollowUp?: Date;
}
export declare class CreateDestinationDto {
    country: string;
    description?: string;
    image?: string;
    fees?: string;
    visaRequirements?: string;
    scholarships?: string;
    universities?: number;
    displayOrder?: number;
}
export declare class UpdateDestinationDto {
    description?: string;
    image?: string;
    fees?: string;
    visaRequirements?: string;
    scholarships?: string;
    universities?: number;
    displayOrder?: number;
    isActive?: boolean;
}
export declare class CreateProgramDto {
    destinationId: string;
    universityName: string;
    programName: string;
    duration?: string;
    fees?: number;
    description?: string;
    requirements?: string;
}
export declare class UpdateProgramDto {
    universityName?: string;
    programName?: string;
    duration?: string;
    fees?: number;
    description?: string;
    requirements?: string;
    isActive?: boolean;
}
export declare class CreateConversionDto {
    leadId: string;
    destinationId?: string;
    notes?: string;
}
