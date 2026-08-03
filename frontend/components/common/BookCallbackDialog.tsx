'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import contactService from '@/services/contact.service';

interface BookCallbackDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function BookCallbackDialog({ isOpen, onClose }: BookCallbackDialogProps) {
    const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-normal text-gray-900">Book Career Guidance</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();
                            setLoading(true);
                            try {
                                await contactService.submitMessage({
                                    name: 'Callback Requester',
                                    email: 'no-reply@eduwala.in',
                                    subject: 'Career Guidance Request',
                                    message: `Phone: ${formData.phone}`,
                                });
                                toast.success('Your request has been submitted successfully!');
                                onClose();
                                setFormData({ name: '', email: '', phone: '' });
                            } catch (error) {
                                console.error('Failed to submit career guidance form', error);
                                toast.error('There was an error submitting your request. Please try again later.');
                            } finally {
                                setLoading(false);
                            }
                        }}
                        className="space-y-4"
                    >
                        <div>
                            <label className="block text-sm font-normal text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <Input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) =>
                                    setFormData({ ...formData, phone: e.target.value })
                                }
                                placeholder="Enter your 10-digit mobile number"
                                required
                                className="w-full h-11 rounded-lg border border-gray-200"
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="flex-1 h-11 rounded-lg border-2 border-gray-200"
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="flex-1 h-11 rounded-lg bg-primary hover:bg-primary/90 text-white font-normal flex items-center justify-center"
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Request Callback'}
                            </Button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
