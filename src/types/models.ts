export interface Report {
    reportId: number;
    description: string;
    imageIds: string[];
    latitude: number;
    longitude: number;
    status: string;
    departmentId?: string;
    issueId?: number;
    createdAt: string;
    userId: number;
    resolutionImageId?: string;
    closedAt?: string;
    verifiedAt?: string;
}

export interface User {
    userId: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    departmentId?: number;
    verified: boolean;
}

export interface Department {
    departmentId: number;
    name: string;
    description: string;
    isActive?: boolean;
}

export interface Issue {
    issueId: number;
    issueDescription: string;
    status: string;
    issueType: string;
    resolutionImageId?: string;
    resolvedAt?: string;
}
export interface Feedback {
    feedbackId: number;
    userId: number;
    issueId: number;
    rating: number;
    comment: string;
    createdAt: string;
}

export interface FeedbackRequest {
    issueId: number;
    rating: number;
    comment: string;
}
