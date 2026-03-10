import { Repository } from 'typeorm';
import { Integration } from './entities/integration.entity';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';
import { EncryptionService } from '../auth/encryption.service';
export declare class IntegrationsService {
    private readonly integrationRepository;
    private readonly encryptionService;
    constructor(integrationRepository: Repository<Integration>, encryptionService: EncryptionService);
    getIntegrations(): Promise<Record<string, string>>;
    updateIntegrations(dto: UpdateIntegrationsDto): Promise<{
        message: string;
    }>;
}
