import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';

@Controller('contact')
export class ContactController {
    constructor(private readonly contactService: ContactService) { }

    @Post()
    create(@Body() createContactDto: CreateContactDto) {
        return this.contactService.create(createContactDto);
    }

    @Get('admin')
    @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
    @RequirePermissions('view:contact_messages')
    findAll(
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '10',
        @Query('status') status?: string,
    ) {
        return this.contactService.findAll(+page, +limit, status);
    }

    @Get('admin/:id')
    @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
    @RequirePermissions('view:contact_messages')
    findOne(@Param('id') id: string) {
        return this.contactService.findOne(id);
    }

    @Patch('admin/:id/status')
    @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
    @RequirePermissions('manage:contact_messages')
    updateStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.contactService.updateStatus(id, status);
    }

    @Delete('admin/:id')
    @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
    @RequirePermissions('manage:contact_messages')
    remove(@Param('id') id: string) {
        return this.contactService.remove(id);
    }
}
