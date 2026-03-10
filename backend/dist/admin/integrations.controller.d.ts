import { IntegrationsService } from './integrations.service';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';
export declare class IntegrationsController {
    private readonly integrationsService;
    constructor(integrationsService: IntegrationsService);
    getIntegrations(): Promise<Record<string, string>>;
    updateIntegrations(updateIntegrationsDto: UpdateIntegrationsDto): Promise<{
        message: string;
    }>;
}
