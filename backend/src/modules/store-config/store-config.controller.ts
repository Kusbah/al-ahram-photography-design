import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { StoreConfig } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { StoreConfigService } from './store-config.service';

@ApiTags('Store Config')
@Controller('store-config')
export class StoreConfigController {
  constructor(private readonly service: StoreConfigService) {}

  @Get()
  getConfig() {
    return this.service.getConfig();
  }

  @Get('bootstrap')
  getBootstrap() {
    return this.service.getBootstrap();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch()
  updateConfig(@Body() patch: Partial<StoreConfig>) {
    return this.service.updateConfig(patch);
  }
}
