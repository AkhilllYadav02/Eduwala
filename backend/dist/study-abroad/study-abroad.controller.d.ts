import { StudyAbroadService } from './study-abroad.service';
import { AuditLogService } from '../audit/audit-log.service';
import { CreateStudyAbroadLeadDto, UpdateStudyAbroadLeadDto, CreateDestinationDto, UpdateDestinationDto, CreateProgramDto, UpdateProgramDto, CreateConversionDto } from './dto';
export declare class StudyAbroadController {
    private readonly studyAbroadService;
    private readonly auditLogService;
    constructor(studyAbroadService: StudyAbroadService, auditLogService: AuditLogService);
    createLead(dto: CreateStudyAbroadLeadDto): Promise<{
        targetExam: string | null;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        status: string;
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
    getDestinations(): Promise<({
        programs: {
            description: string | null;
            duration: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            destinationId: string;
            fees: number | null;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    })[]>;
    getDestinationById(id: string): Promise<{
        programs: {
            description: string | null;
            duration: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            destinationId: string;
            fees: number | null;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    getProgramsByDestination(destinationId: string): Promise<{
        description: string | null;
        duration: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        destinationId: string;
        fees: number | null;
        universityName: string;
        programName: string;
        requirements: string | null;
    }[]>;
    getProgramById(id: string): Promise<{
        destination: {
            description: string | null;
            image: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            country: string;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        };
    } & {
        description: string | null;
        duration: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        destinationId: string;
        fees: number | null;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    getAllLeads(page?: string, pageSize?: string, status?: string): Promise<{
        leads: ({
            conversions: {
                id: string;
                createdAt: Date;
                notes: string | null;
                leadId: string;
                conversionType: string;
                destinationId: string | null;
                conversionDate: Date;
            }[];
        } & {
            targetExam: string | null;
            id: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string | null;
            status: string;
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
            leadId: string;
            conversionType: string;
            destinationId: string | null;
            conversionDate: Date;
        }[];
    } & {
        targetExam: string | null;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        status: string;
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
    updateLead(id: string, dto: UpdateStudyAbroadLeadDto, req: any): Promise<{
        conversions: {
            id: string;
            createdAt: Date;
            notes: string | null;
            leadId: string;
            conversionType: string;
            destinationId: string | null;
            conversionDate: Date;
        }[];
    } & {
        targetExam: string | null;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        status: string;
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
    deleteLead(id: string, req: any): Promise<{
        targetExam: string | null;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        status: string;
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
    createDestination(dto: CreateDestinationDto, req: any): Promise<{
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    getAllDestinationsAdmin(includeInactive?: string): Promise<({
        programs: {
            description: string | null;
            duration: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            destinationId: string;
            fees: number | null;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    })[]>;
    updateDestination(id: string, dto: UpdateDestinationDto, req: any): Promise<{
        programs: {
            description: string | null;
            duration: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            destinationId: string;
            fees: number | null;
            universityName: string;
            programName: string;
            requirements: string | null;
        }[];
    } & {
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    deleteDestination(id: string, req: any): Promise<{
        description: string | null;
        image: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        country: string;
        fees: string | null;
        visaRequirements: string | null;
        scholarships: string | null;
        universities: number;
        displayOrder: number;
    }>;
    getDestinationStats(): Promise<import("./study-abroad.service").DestinationStat[]>;
    getLeadsByDestination(destinationId: string): Promise<({
        conversions: {
            id: string;
            createdAt: Date;
            notes: string | null;
            leadId: string;
            conversionType: string;
            destinationId: string | null;
            conversionDate: Date;
        }[];
    } & {
        targetExam: string | null;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        status: string;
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
    createProgram(dto: CreateProgramDto, req: any): Promise<{
        description: string | null;
        duration: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        destinationId: string;
        fees: number | null;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    updateProgram(id: string, dto: UpdateProgramDto, req: any): Promise<{
        destination: {
            description: string | null;
            image: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            country: string;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        };
    } & {
        description: string | null;
        duration: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        destinationId: string;
        fees: number | null;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    deleteProgram(id: string, req: any): Promise<{
        description: string | null;
        duration: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        destinationId: string;
        fees: number | null;
        universityName: string;
        programName: string;
        requirements: string | null;
    }>;
    createConversion(dto: CreateConversionDto, req: any): Promise<{
        destination: {
            description: string | null;
            image: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            country: string;
            fees: string | null;
            visaRequirements: string | null;
            scholarships: string | null;
            universities: number;
            displayOrder: number;
        } | null;
        lead: {
            targetExam: string | null;
            id: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string | null;
            status: string;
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
    } & {
        id: string;
        createdAt: Date;
        notes: string | null;
        leadId: string;
        conversionType: string;
        destinationId: string | null;
        conversionDate: Date;
    }>;
    getConversionsByLead(leadId: string): Promise<({
        destination: {
            description: string | null;
            image: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            isActive: boolean;
            country: string;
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
        leadId: string;
        conversionType: string;
        destinationId: string | null;
        conversionDate: Date;
    })[]>;
}
