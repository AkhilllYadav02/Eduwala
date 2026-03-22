"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { studyAbroadService } from '@/services/study-abroad';
import { CheckCircle2 } from 'lucide-react';

interface LeadFormProps {
    className?: string;
    variant?: 'default' | 'compact';
    prefillDestination?: string;
}

export default function LeadForm({ className = "", variant = 'default', prefillDestination }: LeadFormProps) {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        preferredDestination: prefillDestination || '',
        currentEducation: '',
        targetExam: '',
        budget: '',
        interestedIn: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState('');
    const [submitError, setSubmitError] = useState('');
    const [dbDestinations, setDbDestinations] = useState<any[]>([]);

    useEffect(() => {
        loadDestinations();
    }, []);

    useEffect(() => {
        if (prefillDestination) {
            setFormData(prev => ({ ...prev, preferredDestination: prefillDestination }));
        }
    }, [prefillDestination]);

    const loadDestinations = async () => {
        try {
            const data = await studyAbroadService.getDestinations();
            setDbDestinations(data || []);
        } catch (error) {
            console.error('Failed to load destinations:', error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError('');
        setSubmitMessage('');

        try {
            // Validate required fields
            if (!formData.firstName || !formData.lastName || !formData.email || !formData.phoneNumber) {
                setSubmitError('Please fill in all required fields');
                setIsSubmitting(false);
                return;
            }

            // Submit the lead
            const result = await studyAbroadService.createLead({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
                preferredDestination: formData.preferredDestination,
                currentEducation: formData.currentEducation,
                targetExam: formData.targetExam,
                budget: formData.budget,
                interestedIn: formData.interestedIn,
                preferredCountries: formData.preferredDestination ? [formData.preferredDestination] : [],
            });

            if (result) {
                setSubmitMessage('✓ Thank you! Our experts will contact you shortly.');
                setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    phoneNumber: '',
                    preferredDestination: prefillDestination || '',
                    currentEducation: '',
                    targetExam: '',
                    budget: '',
                    interestedIn: '',
                });
            }
        } catch (error: any) {
            console.error('Failed to submit form:', error);
            setSubmitError(error.message || 'Failed to submit form. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (variant === 'compact') {
        return (
            <div className={`space-y-4 ${className}`}>
                {submitMessage ? (
                    <div className="p-4 bg-green-50 text-green-700 rounded-lg text-center">
                        <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-600" />
                        <p className="font-medium">{submitMessage}</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-primary/20 rounded-lg text-sm"
                            placeholder="First Name *"
                            required
                        />
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-primary/20 rounded-lg text-sm"
                            placeholder="Last Name *"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-primary/20 rounded-lg text-sm"
                            placeholder="Email *"
                            required
                        />
                        <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-primary/20 rounded-lg text-sm"
                            placeholder="Phone *"
                            required
                        />
                        <select
                            name="preferredDestination"
                            value={formData.preferredDestination}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-primary/20 rounded-lg text-sm"
                            disabled={!!prefillDestination}
                        >
                            <option value="">Select Destination</option>
                            {dbDestinations.map((dest) => (
                                <option key={dest.id} value={dest.country}>{dest.country}</option>
                            ))}
                        </select>
                        {submitError && (
                            <div className="p-2 bg-red-50 text-red-700 rounded text-xs">
                                {submitError}
                            </div>
                        )}
                        <Button
                            type="submit"
                            className="w-full bg-accent text-white hover:bg-accent/90"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Sending...' : 'Inquire Now'}
                        </Button>
                    </form>
                )}
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">First Name *</label>
                    <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                        placeholder="John"
                        required
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Last Name *</label>
                    <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                        placeholder="Doe"
                        required
                    />
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Email Address *</label>
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                    placeholder="john@example.com"
                    required
                />
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Phone Number *</label>
                <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                    placeholder="+91 98765 43210"
                    required
                />
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Preferred Destination</label>
                <select
                    name="preferredDestination"
                    value={formData.preferredDestination}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                    disabled={!!prefillDestination}
                >
                    <option value="">Select a country</option>
                    {dbDestinations.length > 0 ? (
                        dbDestinations.map((dest) => (
                            <option key={dest.id} value={dest.country}>{dest.country}</option>
                        ))
                    ) : (
                        <>
                            <option value="USA">USA</option>
                            <option value="UK">UK</option>
                            <option value="Canada">Canada</option>
                            <option value="Australia">Australia</option>
                            <option value="Germany">Germany</option>
                        </>
                    )}
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Current Education Level</label>
                <select
                    name="currentEducation"
                    value={formData.currentEducation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                >
                    <option value="">Select your current level</option>
                    <option value="High School">High School</option>
                    <option value="Bachelor&apos;s">Bachelor&apos;s</option>
                    <option value="Master&apos;s">Master&apos;s</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Budget Range</label>
                <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all bg-background text-foreground"
                >
                    <option value="">Select budget range</option>
                    <option value="Under $10,000">Under $10,000</option>
                    <option value="$10,000 - $30,000">$10,000 - $30,000</option>
                    <option value="$30,000 - $60,000">$30,000 - $60,000</option>
                    <option value="Above $60,000">Above $60,000</option>
                </select>
            </div>

            {submitMessage && (
                <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm">
                    {submitMessage}
                </div>
            )}
            {submitError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    {submitError}
                </div>
            )}

            <Button
                type="submit"
                size="lg"
                className="w-full font-bold text-lg h-12 mt-4 rounded-lg shadow-lg shadow-accent/30 bg-accent text-white hover:bg-accent/90 hover:shadow-accent/50 transition-all hover:-translate-y-1 disabled:opacity-50"
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Submitting...' : 'Get Free Consultation'}
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-4">
                By submitting this form, you agree to our Terms of Service and Privacy Policy.
            </p>
        </form>
    );
}
