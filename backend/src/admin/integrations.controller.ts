import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { IntegrationsService } from './integrations.service';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';

@Controller('admin/integrations')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  @Get()
  async getIntegrations() {
    return this.integrationsService.getIntegrations();
  }

  @Put()
  async updateIntegrations(
    @Body() updateIntegrationsDto: UpdateIntegrationsDto,
  ) {
    return this.integrationsService.updateIntegrations(updateIntegrationsDto);
  }
}
