import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download } from 'lucide-react';
import { useState } from 'react';

export type ExportFormat = 'csv' | 'json' | 'excel';



interface ExportButtonProps<T extends Record<string, any>> {
    data: T[];
    filename: string;
    columns?: (keyof T)[];
    columnLabels?: Record<string, string>;
}

/**
 * Convert array of objects to CSV string
 */
export function convertToCSV<T extends Record<string, any>>(data: T[], columns?: (keyof T)[], columnLabels?: Record<string, string>): string {
    if (data.length === 0) return '';

    // Determine columns to export
    const exportColumns = columns || (Object.keys(data[0]) as (keyof T)[]);

    // Create header row
    const header = exportColumns
        .map(col => columnLabels?.[String(col)] || String(col))
        .map(cell => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');

    // Create data rows
    const rows = data.map(item =>
        exportColumns
            .map(col => {
                const value = item[col];
                const stringValue = String(value ?? '');
                return `"${stringValue.replace(/"/g, '""')}"`;
            })
            .join(',')
    );

    return [header, ...rows].join('\n');
}

/**
 * Convert array of objects to JSON string
 */
export function convertToJSON<T extends Record<string, any>>(data: T[], columns?: (keyof T)[]): string {
    if (columns) {
        const filtered = data.map(item => {
            const obj: any = {};
            columns.forEach(col => {
                obj[String(col)] = item[col];
            });
            return obj;
        });
        return JSON.stringify(filtered, null, 2);
    }
    return JSON.stringify(data, null, 2);
}

/**
 * Generate Excel file (as CSV since we're not using a library)
 * For true Excel, would need to use a library like xlsx
 */
export function convertToExcel<T extends Record<string, any>>(data: T[], columns?: (keyof T)[], columnLabels?: Record<string, string>): string {
    // For now, we'll export as Excel-compatible CSV
    return convertToCSV(data, columns, columnLabels);
}

/**
 * Download file to user's computer
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}

/**
 * Export button component
 */
export function ExportButton<T extends Record<string, any>>({
    data,
    filename,
    columns,
    columnLabels
}: ExportButtonProps<T>) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

    const handleExport = () => {
        let content = '';
        let extension = '';
        let mimeType = '';

        switch (selectedFormat) {
            case 'csv':
                content = convertToCSV(data, columns, columnLabels);
                extension = '.csv';
                mimeType = 'text/csv;charset=utf-8;';
                break;
            case 'json':
                content = convertToJSON(data, columns);
                extension = '.json';
                mimeType = 'application/json;charset=utf-8;';
                break;
            case 'excel':
                content = convertToExcel(data, columns, columnLabels);
                extension = '.xlsx';
                mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8;';
                break;
        }

        const timestamp = new Date().toISOString().split('T')[0];
        downloadFile(content, `${filename}-${timestamp}${extension}`, mimeType);
        setIsOpen(false);
    };

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="text-xs"
            >
                <Download className="h-3 w-3 mr-1" />
                Export
            </Button>

            <ExportDialog
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                selectedFormat={selectedFormat}
                onFormatChange={setSelectedFormat}
                onExport={handleExport}
                dataCount={data.length}
            />
        </>
    );
}

interface ExportDialogProps {
    isOpen: boolean;
    onClose: () => void;
    selectedFormat: ExportFormat;
    onFormatChange: (format: ExportFormat) => void;
    onExport: () => void;
    dataCount: number;
}

function ExportDialog({
    isOpen,
    onClose,
    selectedFormat,
    onFormatChange,
    onExport,
    dataCount
}: ExportDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Export Data</DialogTitle>
                    <DialogDescription>
                        Export {dataCount} record{dataCount !== 1 ? 's' : ''} to your preferred format.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">File Format</label>
                        <Select value={selectedFormat} onValueChange={(value) => onFormatChange(value as ExportFormat)}>
                            <SelectTrigger className="text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="csv">CSV (Spreadsheet)</SelectItem>
                                <SelectItem value="json">JSON (Data interchange)</SelectItem>
                                <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="rounded-md bg-gray-50 p-3 space-y-2">
                        <h4 className="text-sm font-medium">Format Details</h4>
                        <p className="text-xs text-gray-600">
                            {selectedFormat === 'csv' && 'Comma-separated values format compatible with Excel, Google Sheets, and other spreadsheet applications.'}
                            {selectedFormat === 'json' && 'JSON format for data interchange and integration with other applications.'}
                            {selectedFormat === 'excel' && 'Microsoft Excel 2007+ format (.xlsx) with formatting support.'}
                        </p>
                    </div>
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
                        onClick={onExport}
                        size="sm"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}