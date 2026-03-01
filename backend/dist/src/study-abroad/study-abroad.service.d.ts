import { PrismaService } from '../prisma.service';
import { CreateStudyAbroadLeadDto, UpdateStudyAbroadLeadDto, CreateDestinationDto, UpdateDestinationDto, CreateProgramDto, UpdateProgramDto } from './dto';
export interface DestinationStat {
    destination: string;
    programCount: number;
    leadsInterested: number;
}
export declare class StudyAbroadService {
    private prisma;
    constructor(prisma: PrismaService);
    createLead(dto: CreateStudyAbroadLeadDto): Promise<{
        id: string;
        updatedAt: Date;
        status: string;
        userId: string | null;
        createdAt: Date;
        email: string;
        targetExam: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        preferredDestination: string | null;
        currentEducation: string | null;
        budget: string | null;
        interestedIn: string | null;
        preferredCountries: string[];
        notes: string | null;
        assignedTo: string | null;
        lastFollowUp: Date | null;
    }>;
    getAllLeads(page?: number, pageSize?: number, status?: string): Promise<{
        leads: ({
            conversions: {
                id: string;
                createdAt: Date;
                notes: string | null;
                destinationId: string | null;
                leadId: string;
                conversionType: string;
                conversionDate: Date;
            }[];
        } & {
            id: string;
            updatedAt: Date;
            status: string;
            userId: string | null;
            createdAt: Date;
            email: string;
            targetExam: string | null;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            preferredDestination: string | null;
            currentEducation: string | null;
            budget: string | null;
            interestedIn: string | null;
            preferredCountries: string[];
            notes: string | null;
            assignedTo: string | null;
            lastFollowUp: Date | null;
        })[];
        pagination: {
            total: number;
            page: number;
            pageSize: number;
            pages: number;
        };
    }>;
    getLeadById(id: string): Promise<{
        conversions: {
            id: string;
            createdAt: Date;
            notes: string | null;
            destinationId: string | null;
            leadId: string;
            conversionType: string;
            conversionDate: Date;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        status: string;
        userId: string | null;
        createdAt: Date;
        email: string;
        targetExam: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        preferredDestination: string | null;
        currentEducation: string | null;
        budget: string | null;
        interestedIn: string | null;
        preferredCountries: string[];
        notes: string | null;
        assignedTo: string | null;
        lastFollowUp: Date | null;
    }>;
    updateLead(id: string, dto: UpdateStudyAbroadLeadDto): Promise<{
        conversions: {
            id: string;
            createdAt: Date;
            notes: string | null;
            destinationId: string | null;
            leadId: string;
            conversionType: string;
            conversionDate: Date;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        status: string;
        userId: string | null;
        createdAt: Date;
        email: string;
        targetExam: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        preferredDestination: string | null;
        currentEducation: string | null;
        budget: string | null;
        interestedIn: string | null;
        preferredCountries: string[];
        notes: string | null;
        assignedTo: string | null;
        lastFollowUp: Date | null;
    }>;
    deleteLead(id: string): Promise<{
        id: string;
        updatedAt: Date;
        status: string;
        userId: string | null;
        createdAt: Date;
        email: string;
        targetExam: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        preferredDestination: string | null;
        currentEducation: string | null;
        budget: string | null;
        interestedIn: string | null;
        preferredCountries: string[];
        notes: string | null;
        assignedTo: string | null;
        lastFollowUp: Date | null;
    }>;
    getLeadStats(): Promise<{
        total: number;
        newLeads: number;
        qualified: number;
        converted: number;
        conversionRate: string | number;
    }>;
    createDestination(dto: CreateDestinationDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        country: string;
        image: string | null;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    getAllDestinations(includeInactive?: boolean): Promise<({
        programs: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            duration: string | null;
            isActive: boolean;
            fees: number | null;
            destinationId: string;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        country: string;
        image: string | null;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    })[]>;
    getDestinationById(id: string): Promise<{
        programs: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            duration: string | null;
            isActive: boolean;
            fees: number | null;
            destinationId: string;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        country: string;
        image: string | null;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    updateDestination(id: string, dto: UpdateDestinationDto): Promise<{
        programs: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            duration: string | null;
            isActive: boolean;
            fees: number | null;
            destinationId: string;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        country: string;
        image: string | null;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    deleteDestination(id: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        country: string;
        image: string | null;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    createProgram(dto: CreateProgramDto): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        duration: string | null;
        isActive: boolean;
        fees: number | null;
        destinationId: string;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    getProgramsByDestination(destinationId: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        duration: string | null;
        isActive: boolean;
        fees: number | null;
        destinationId: string;
        universityName: string;
        programName: string;
        requirements: string | null;
    }[]>;
    getProgramById(id: string): Promise<{
        destination: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            isActive: boolean;
            country: string;
            image: string | null;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        };
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        duration: string | null;
        isActive: boolean;
        fees: number | null;
        destinationId: string;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    updateProgram(id: string, dto: UpdateProgramDto): Promise<{
        destination: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            isActive: boolean;
            country: string;
            image: string | null;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        };
    } & {
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        duration: string | null;
        isActive: boolean;
        fees: number | null;
        destinationId: string;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    deleteProgram(id: string): Promise<{
        id: string;
        updatedAt: Date;
        createdAt: Date;
        description: string | null;
        duration: string | null;
        isActive: boolean;
        fees: number | null;
        destinationId: string;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    createConversion(leadId: string, destinationId?: string, notes?: string): Promise<{
        lead: {
            id: string;
            updatedAt: Date;
            status: string;
            userId: string | null;
            createdAt: Date;
            email: string;
            targetExam: string | null;
            firstName: string;
            lastName: string;
            phoneNumber: string;
            preferredDestination: string | null;
            currentEducation: string | null;
            budget: string | null;
            interestedIn: string | null;
            preferredCountries: string[];
            notes: string | null;
            assignedTo: string | null;
            lastFollowUp: Date | null;
        };
        destination: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            isActive: boolean;
            country: string;
            image: string | null;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        notes: string | null;
        destinationId: string | null;
        leadId: string;
        conversionType: string;
        conversionDate: Date;
    }>;
    getConversionsByLead(leadId: string): Promise<({
        destination: {
            id: string;
            updatedAt: Date;
            createdAt: Date;
            description: string | null;
            isActive: boolean;
            country: string;
            image: string | null;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        notes: string | null;
        destinationId: string | null;
        leadId: string;
        conversionType: string;
        conversionDate: Date;
    })[]>;
    getDestinationStats(): Promise<DestinationStat[]>;
    getLeadsByDestination(destinationId: string): Promise<({
        conversions: {
            id: string;
            createdAt: Date;
            notes: string | null;
            destinationId: string | null;
            leadId: string;
            conversionType: string;
            conversionDate: Date;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        status: string;
        userId: string | null;
        createdAt: Date;
        email: string;
        targetExam: string | null;
        firstName: string;
        lastName: string;
        phoneNumber: string;
        preferredDestination: string | null;
        currentEducation: string | null;
        budget: string | null;
        interestedIn: string | null;
        preferredCountries: string[];
        notes: string | null;
        assignedTo: string | null;
        lastFollowUp: Date | null;
    })[]>;
}
