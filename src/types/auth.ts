export interface User {
    id: number;
    name: string;
    role: string;
    email: string;
    departmentId?: number;
}

export interface AuthResponse {
    token: string;
    userId: string;
    name: string;
    role: string;
    departmentId?: number;
    expirationTime: number;
}

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: string }>;
    logout: () => void;
    signup: (userData: any) => Promise<{ success: boolean; message?: string }>;
    updateUser: (updatedData: Partial<User>) => Promise<{ success: boolean; message?: string }>;
}
