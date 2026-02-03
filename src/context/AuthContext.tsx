import { createContext, useState, useEffect, type ReactNode } from 'react';
import api from '../services/api';
import type { User, AuthContextType } from '../types/auth';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post('/users/login', { email, password });
            console.log("LOGIN RESPONSE DEBUG:", response.data); // DEBUG LOG
            const { jwt, userId, name, role, departmentId } = response.data;

            // Save to local storage
            localStorage.setItem('token', jwt);

            // Construct user object from response
            const userObj: User = {
                id: userId,
                name: name,
                role: role,
                email: email,
                departmentId: departmentId
            };

            localStorage.setItem('user', JSON.stringify(userObj));
            setUser(userObj);
            // Return success and the user role/object for immediate redirection
            return { success: true, role: role };
        } catch (error: any) {
            console.error('Login failed', error);
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const signup = async (userData: any) => {
        try {
            await api.post('/users/signup', userData);
            return { success: true };
        } catch (error: any) {
            console.error('Signup failed', error);
            return { success: false, message: error.response?.data?.message || 'Signup failed' };
        }
    };

    const updateUser = async (updatedData: Partial<User>) => {
        try {
            if (!user) return { success: false, message: 'No user logged in' };

            // Split name into first and last name for backend
            const nameParts = (updatedData.name || user.name).split(' ');
            const firstName = nameParts[0];
            const lastName = nameParts.slice(1).join(' ') || '.'; // Backend might require lastName

            const payload = {
                ...user,
                ...updatedData,
                firstName: firstName,
                lastName: lastName
            };

            await api.put(`/users/${user.id}`, payload);

            const updatedUser: User = {
                ...user,
                ...updatedData
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            return { success: true };
        } catch (error: any) {
            console.error('Update failed', error);
            return { success: false, message: error.response?.data?.message || 'Update failed' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, signup, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
