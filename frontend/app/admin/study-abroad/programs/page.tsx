'use client';

import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { Plus, Edit2, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

interface Destination {
  id: string;
  country: string;
}

interface Program {
  id: string;
  destinationId: string;
  destination?: Destination;
  universityName: string;
  programName: string;
  duration?: string;
  fees?: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDestinationFilter, setSelectedDestinationFilter] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialFormState = {
    destinationId: '',
    universityName: '',
    programName: '',
    duration: '',
    fees: '',
    description: '',
    isActive: true,
  };

  const [formData, setFormData] = useState(initialFormState);

  const fetchDestinations = React.useCallback(async () => {
    try {
      const response = await fetch('/api/study-abroad/destinations');
      if (response.ok) {
        const data = await response.json();
        setDestinations(data);
      }
    } catch (error) {
      console.error('Failed to fetch destinations:', error);
    }
  }, []);

  const fetchPrograms = React.useCallback(async () => {
    try {
      setLoading(true);
      let url = '/api/study-abroad/admin/programs?includeInactive=true';
      if (selectedDestinationFilter && selectedDestinationFilter !== 'ALL') {
        url = `/api/study-abroad/destinations/${selectedDestinationFilter}/programs?includeInactive=true`;
      }
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setPrograms(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Failed to fetch programs:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedDestinationFilter]);

  useEffect(() => {
    fetchDestinations();
    fetchPrograms();
  }, [fetchDestinations, fetchPrograms]);

  const openAddDialog = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsDialogOpen(true);
  };

  const openEditDialog = (program: Program) => {
    setEditingId(program.id);
    setFormData({
      destinationId: program.destinationId,
      universityName: program.universityName,
      programName: program.programName,
      duration: program.duration || '',
      fees: program.fees ? program.fees.toString() : '',
      description: program.description || '',
      isActive: program.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (
      !formData.destinationId.trim() ||
      !formData.universityName.trim() ||
      !formData.programName.trim()
    ) {
      alert('Destination, university name, and program name are required');
      return;
    }

    try {
      const url = editingId
        ? `/api/study-abroad/admin/programs/${editingId}`
        : '/api/study-abroad/admin/programs';

      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          fees: formData.fees ? parseFloat(formData.fees) : null,
        }),
      });

      if (response.ok) {
        fetchPrograms();
        setIsDialogOpen(false);
        setFormData(initialFormState);
        setEditingId(null);
      }
    } catch (error) {
      console.error(`Failed to ${editingId ? 'update' : 'create'} program:`, error);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (!confirm('Are you sure you want to delete this program?')) return;

    try {
      const response = await fetch(`/api/study-abroad/admin/programs/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchPrograms();
      }
    } catch (error) {
      console.error('Failed to delete program:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters and Add Button */}
      <div className="flex gap-4 items-center justify-between">
        <Select value={selectedDestinationFilter} onValueChange={setSelectedDestinationFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All destinations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Destinations</SelectItem>
            {destinations.map((dest) => (
              <SelectItem key={dest.id} value={dest.id}>
                {dest.country}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={openAddDialog} className="gap-2 bg-pink-600 hover:bg-pink-700 text-white">
          <Plus className="h-4 w-4" />
          Add Program
        </Button>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Program' : 'Add New Program'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Destination *</label>
                <Select value={formData.destinationId} onValueChange={(value) => setFormData({ ...formData, destinationId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {destinations.map((dest) => (
                      <SelectItem key={dest.id} value={dest.id}>
                        {dest.country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">University Name *</label>
                <Input
                  value={formData.universityName}
                  onChange={(e) => setFormData({ ...formData, universityName: e.target.value })}
                  placeholder="e.g., Harvard University"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Program Name *</label>
                <Input
                  value={formData.programName}
                  onChange={(e) => setFormData({ ...formData, programName: e.target.value })}
                  placeholder="e.g., Computer Science MSc"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Duration</label>
                <Input
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  placeholder="e.g., 2 Years"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Fees ($)</label>
                <Input
                  type="number"
                  value={formData.fees}
                  onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                  placeholder="e.g., 60000"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Program details..."
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <label className="text-sm font-medium">Active (Visible)</label>
              </div>

              <Button onClick={handleSubmit} className="w-full bg-pink-600 hover:bg-pink-700 text-white">
                {editingId ? 'Update Program' : 'Create Program'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Study Programs</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : programs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No programs found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>University</TableHead>
                    <TableHead>Program</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Fees</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {programs.map((program) => (
                    <TableRow key={program.id}>
                      <TableCell>{program.destination?.country || 'N/A'}</TableCell>
                      <TableCell className="font-medium">{program.universityName}</TableCell>
                      <TableCell>{program.programName}</TableCell>
                      <TableCell>{program.duration || '-'}</TableCell>
                      <TableCell>
                        {program.fees ? `$${program.fees.toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell>
                        {program.isActive ? (
                          <span className="text-green-600 font-medium">✓ Active</span>
                        ) : (
                          <span className="text-red-600 font-medium">✗ Inactive</span>
                        )}
                      </TableCell>
                      <TableCell className="space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(program)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteProgram(program.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
