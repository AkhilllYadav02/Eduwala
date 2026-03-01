'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

interface Destination {
  id: string;
  country: string;
  description?: string;
  image?: string;
  fees?: string;
  universities: number;
  visaRequirements?: string;
  scholarships?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialFormState = {
    country: '',
    description: '',
    image: '',
    fees: '',
    visaRequirements: '',
    scholarships: '',
    universities: 0,
    displayOrder: 0,
    isActive: true,
  };

  const [formData, setFormData] = useState(initialFormState);

  const fetchDestinations = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/study-abroad/admin/destinations?includeInactive=true');
      if (response.ok) {
        const data = await response.json();
        setDestinations(data);
      }
    } catch (error) {
      console.error('Failed to fetch destinations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  const openAddDialog = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsDialogOpen(true);
  };

  const openEditDialog = (dest: Destination) => {
    setEditingId(dest.id);
    setFormData({
      country: dest.country,
      description: dest.description || '',
      image: dest.image || '',
      fees: dest.fees || '',
      visaRequirements: dest.visaRequirements || '',
      scholarships: dest.scholarships || '',
      universities: dest.universities,
      displayOrder: dest.displayOrder,
      isActive: dest.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.country.trim()) {
      alert('Country name is required');
      return;
    }

    try {
      const url = editingId
        ? `/api/study-abroad/admin/destinations/${editingId}`
        : '/api/study-abroad/admin/destinations';

      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchDestinations();
        setIsDialogOpen(false);
        setFormData(initialFormState);
        setEditingId(null);
      }
    } catch (error) {
      console.error(`Failed to ${editingId ? 'update' : 'create'} destination:`, error);
    }
  };

  const handleDeleteDestination = async (id: string) => {
    if (!confirm('Are you sure you want to delete this destination?')) return;

    try {
      const response = await fetch(`/api/study-abroad/admin/destinations/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchDestinations();
      }
    } catch (error) {
      console.error('Failed to delete destination:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Button */}
      <div className="flex justify-end">
        <Button onClick={openAddDialog} className="gap-2 bg-pink-600 hover:bg-pink-700 text-white">
          <Plus className="h-4 w-4" />
          Add Destination
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Destination' : 'Add New Destination'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 gap-y-6 pt-4">
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">Country Name *</label>
              <Input
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                placeholder="e.g., USA"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">Image URL</label>
              <Input
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the destination..."
                rows={3}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Typical Fees</label>
              <Input
                value={formData.fees}
                onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                placeholder="e.g., $30k - $60k/yr"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Universities Count</label>
              <Input
                type="number"
                value={formData.universities}
                onChange={(e) =>
                  setFormData({ ...formData, universities: parseInt(e.target.value) || 0 })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">Visa Requirements</label>
              <Textarea
                value={formData.visaRequirements}
                onChange={(e) => setFormData({ ...formData, visaRequirements: e.target.value })}
                placeholder="Details about visa process..."
                rows={3}
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">Scholarships</label>
              <Textarea
                value={formData.scholarships}
                onChange={(e) => setFormData({ ...formData, scholarships: e.target.value })}
                placeholder="Available scholarship info..."
                rows={3}
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Display Order</label>
              <Input
                type="number"
                className="w-24"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <label className="text-sm font-medium">Active (Visible on site)</label>
            </div>

            <div className="md:col-span-2 pt-4">
              <Button onClick={handleSubmit} className="w-full bg-pink-600 hover:bg-pink-700 text-white">
                {editingId ? 'Update Destination' : 'Create Destination'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="text-center py-8 col-span-full">Loading...</div>
        ) : destinations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground col-span-full">No destinations found</div>
        ) : (
          destinations.map((dest) => (
            <Card key={dest.id} className={`flex flex-col relative overflow-hidden group border transition-all hover:shadow-md ${!dest.isActive ? 'opacity-75 bg-gray-50' : 'border-primary/10'}`}>
              {!dest.isActive && (
                <div className="absolute top-2 right-2 bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded font-medium z-10">
                  Inactive
                </div>
              )}

              {dest.image && (
                <div className="h-32 w-full relative bg-gray-100">
                  <Image src={dest.image} alt={dest.country} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-2 left-4 text-white font-bold text-lg drop-shadow-md">
                    {dest.country}
                  </div>
                </div>
              )}

              <CardHeader className={`${dest.image ? 'pt-2' : ''} pb-2`}>
                {!dest.image && (
                  <div className="flex justify-between items-start">
                    <CardTitle>{dest.country}</CardTitle>
                  </div>
                )}
              </CardHeader>

              <CardContent className="flex-grow space-y-3 pt-0">
                {dest.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {dest.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-gray-100 p-2 rounded">
                    <span className="block text-gray-500">Universities</span>
                    <span className="font-semibold">{dest.universities}</span>
                  </div>
                  <div className="bg-gray-100 p-2 rounded">
                    <span className="block text-gray-500">Fees/yr</span>
                    <span className="font-semibold">{dest.fees || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t mt-2">
                  <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => openEditDialog(dest)}>
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDeleteDestination(dest.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}