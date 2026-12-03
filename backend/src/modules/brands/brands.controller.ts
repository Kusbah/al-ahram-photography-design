import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { Brand } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreateBrandDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(@InjectRepository(Brand) private readonly brandRepo: Repository<Brand>) {}

  @Get()
  findAll() {
    return this.brandRepo.find({ order: { sortOrder: 'ASC', name: 'ASC' } });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateBrandDto) {
    const slug =
      dto.slug ||
      dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    return this.brandRepo.save(
      this.brandRepo.create({
        name: dto.name,
        slug,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      }),
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateBrandDto>) {
    await this.brandRepo.update(id, dto);
    return this.brandRepo.findOneBy({ id });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.brandRepo.delete(id);
    return { deleted: true };
  }
}
