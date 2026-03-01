import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Filter, X, Save, Download } from 'lucide-react';

export interface FilterConfig {
    [key: string]: any;
}

interface SavedFilter {
    id: string;
    name: string;
    filters: FilterConfig;
}

interface FilterBarProps {
    filters: FilterConfig;
    onFiltersChange: (filters: FilterConfig) => void;
    onApply?: () => void;
}

interface AdvancedFiltersProps {
    filters: FilterConfig;
    onFiltersChange: (filters: FilterConfig) => void;
    status?: { label: string; value: string }[];
    dateRange?: boolean;
    scoreRange?: boolean;
}

export function AdvancedFilters({
    filters,
    onFiltersChange,
    status,
    dateRange,
    scoreRange
}: AdvancedFiltersProps) {
    const handleFilterChange = (key: string, value: any) => {
        const newFilters = { ...filters };
        if (value === undefined || value === null || value === '' || value === 'all') {
            delete newFilters[key];
        } else {
            newFilters[key] = value;
        }
        onFiltersChange(newFilters);
    };

    const clearFilters = () => {
        onFiltersChange({});
    };

    const hasActiveFilters = Object.keys(filters).length > 0;

    return (
        <Card className="p-4 bg-white border-gray-200 shadow-sm">
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-gray-600" />
                        <h3 className="font-semibold text-sm">Advanced Filters</h3>
                    </div>
                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="text-xs"
                        >
                            <X className="h-3 w-3 mr-1" />
                            Clear All
                        </Button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {status && (
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-600">Status</label>
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) => handleFilterChange('status', value)}
                            >
                                <SelectTrigger className="h-8 text-sm">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All statuses</SelectItem>
                                    {status.map(s => (
                                        <SelectItem key={s.value} value={s.value}>
                                            {s.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {dateRange && (
                        <>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-600">From Date</label>
                                <Input
                                    type="date"
                                    className="h-8 text-sm"
                                    value={filters.dateFrom || ''}
                                    onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-600">To Date</label>
                                <Input
                                    type="date"
                                    className="h-8 text-sm"
                                    value={filters.dateTo || ''}
                                    onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                                />
                            </div>
                        </>
                    )}

                    {scoreRange && (
                        <>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-600">Min Score (%)</label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    className="h-8 text-sm"
                                    value={filters.minScore || ''}
                                    onChange={(e) => handleFilterChange('minScore', e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-gray-600">Max Score (%)</label>
                                <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    className="h-8 text-sm"
                                    value={filters.maxScore || ''}
                                    onChange={(e) => handleFilterChange('maxScore', e.target.value)}
                                    placeholder="100"
                                />
                            </div>
                        </>
                    )}
                </div>

                {hasActiveFilters && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                        {Object.entries(filters).map(([key, value]) =>
                            value && (
                                <Badge
                                    key={key}
                                    variant="secondary"
                                    className="bg-blue-50 text-blue-700 border-blue-200"
                                >
                                    {key.charAt(0).toUpperCase() + key.slice(1)}: {String(value)}
                                    <button
                                        onClick={() => handleFilterChange(key, undefined)}
                                        className="ml-1 hover:opacity-70"
                                    >
                                        ×
                                    </button>
                                </Badge>
                            )
                        )}
                    </div>
                )}
            </div>
        </Card>
    );
}

export function FilterBar({
    filters,
    onFiltersChange,
    onApply
}: FilterBarProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
    const [filterName, setFilterName] = useState('');

    const handleSaveFilter = () => {
        if (filterName.trim()) {
            const newFilter: SavedFilter = {
                id: Date.now().toString(),
                name: filterName,
                filters: { ...filters }
            };
            setSavedFilters([...savedFilters, newFilter]);
            setFilterName('');
            setIsOpen(false);
        }
    };

    const handleLoadFilter = (filter: SavedFilter) => {
        onFiltersChange(filter.filters);
        onApply?.();
    };

    const handleDeleteFilter = (id: string) => {
        setSavedFilters(savedFilters.filter(f => f.id !== id));
    };

    const hasActiveFilters = Object.keys(filters).length > 0;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">Quick Filters</span>
                    {hasActiveFilters && (
                        <Badge variant="default" className="text-xs">
                            {Object.keys(filters).length} active
                        </Badge>
                    )}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsOpen(true)}
                    className="text-xs"
                >
                    <Save className="h-3 w-3 mr-1" />
                    Save Filter
                </Button>
            </div>

            {savedFilters.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {savedFilters.map(filter => (
                        <div key={filter.id} className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleLoadFilter(filter)}
                                className="text-xs py-1 h-7"
                            >
                                <Download className="h-3 w-3 mr-1" />
                                {filter.name}
                            </Button>
                            <button
                                onClick={() => handleDeleteFilter(filter.id)}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <SaveFilterDialog
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                filterName={filterName}
                setFilterName={setFilterName}
                onSave={handleSaveFilter}
            />
        </div>
    );
}

function SaveFilterDialog({
    isOpen,
    onClose,
    filterName,
    setFilterName,
    onSave
}: {
    isOpen: boolean;
    onClose: () => void;
    filterName: string;
    setFilterName: (name: string) => void;
    onSave: () => void;
}) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Save Filter Preset</DialogTitle>
                    <DialogDescription>
                        Give this filter a name to save it for future use.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <Input
                        placeholder="e.g., Active High Engagement Users"
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                        className="text-sm"
                    />
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        size="sm"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onSave}
                        disabled={!filterName.trim()}
                        size="sm"
                    >
                        Save Filter
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}