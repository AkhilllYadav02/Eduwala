import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Integration } from './entities/integration.entity';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';
import { EncryptionService } from '../auth/encryption.service';

@Injectable()
export class IntegrationsService {
  constructor(
    @InjectRepository(Integration)
    private readonly integrationRepository: Repository<Integration>,
    private readonly encryptionService: EncryptionService,
  ) {}

  async getIntegrations(): Promise<Record<string, string>> {
    const integrations = await this.integrationRepository.find();
    const decryptedIntegrations: Record<string, string> = {};

    // Initialize with empty strings
    const keys = [
      'razorpay_id',
      'razorpay_secret',
      'email_host',
      'email_port',
      'email_user',
      'email_pass',
      'openrouter_api_key',
    ];
    keys.forEach((key) => (decryptedIntegrations[key] = ''));

    for (const integration of integrations) {
      if (integration.value) {
        try {
          decryptedIntegrations[integration.name] =
            this.encryptionService.decrypt(integration.value);
        } catch (e) {
          console.error(`Failed to decrypt ${integration.name}`, e);
          decryptedIntegrations[integration.name] = 'DECRYPTION_ERROR';
        }
      }
    }
    return decryptedIntegrations;
  }

  async updateIntegrations(dto: UpdateIntegrationsDto) {
    const toUpdate: {
      name: keyof UpdateIntegrationsDto;
      value: string | undefined;
    }[] = [
      { name: 'razorpay_id', value: dto.razorpay_id },
      { name: 'razorpay_secret', value: dto.razorpay_secret },
      { name: 'email_host', value: dto.email_host },
      { name: 'email_port', value: dto.email_port },
      { name: 'email_user', value: dto.email_user },
      { name: 'email_pass', value: dto.email_pass },
      { name: 'openrouter_api_key', value: dto.openrouter_api_key },
    ];

    for (const item of toUpdate) {
      // Only update if the value is provided and not an empty string
      if (item.value) {
        const encryptedValue = this.encryptionService.encrypt(item.value);
        await this.integrationRepository.save({
          name: item.name,
          value: encryptedValue,
        });
      }
    }
    return { message: 'Integrations updated successfully' };
  }
}
