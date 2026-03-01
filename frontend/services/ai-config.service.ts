import adminService from "./admin.service";

export interface AiConfig {
    key: string;
    value: string;
}

const aiConfigService = {
    async getAllConfigs() {
        const settings = await adminService.getSettings();
        return settings;
    },

    async getConfig(key: string) {
        try {
            const settings = await adminService.getSettings();
            const setting = settings.find((s: any) => s.key === key);
            return setting ? { key: setting.key, value: setting.value } : null;
        } catch {
            return null;
        }
    },

    async updateConfig(key: string, value: string) {
        try {
            return await adminService.updateSetting(key, value);
        } catch (error) {
            console.error(`Failed to update config ${key}`, error);
            throw error;
        }
    }
};

export default aiConfigService;