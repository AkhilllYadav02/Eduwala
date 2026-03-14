import { SettingsService } from './settings.service';
export declare class SettingsController {
    private readonly settingsService;
    constructor(settingsService: SettingsService);
    findAll(): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }[]>;
    update(body: {
        key: string;
        value: string;
    }): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }>;
    remove(key: string): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }>;
}
