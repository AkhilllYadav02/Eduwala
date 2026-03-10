import { SettingsService } from './settings.service';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    findAll(): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }[]>;
    update(body: {
        key: string;
        value: string;
    }): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }>;
    remove(key: string): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }>;
}
