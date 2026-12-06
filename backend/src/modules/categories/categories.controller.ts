import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsArray, IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { In, Repository } from 'typeorm';
import { Category, Product } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class UpsertCategoryDto {
  @IsString()
  key: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  nameEn?: string | null;

  @IsOptional()
  @IsString()
  sub?: string;

  @IsOptional()
  @IsString()
  subEn?: string | null;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsInt()
  displayCount?: number;

  @IsOptional()
  @IsBoolean()
  showOnHome?: boolean;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsString()
  crumb: string;

  @IsOptional()
  @IsString()
  crumbEn?: string | null;

  @IsString()
  titlePrefix: string;

  @IsOptional()
  @IsString()
  titlePrefixEn?: string | null;

  @IsString()
  titleAccent: string;

  @IsOptional()
  @IsString()
  titleAccentEn?: string | null;

  @IsOptional()
  @IsString()
  desc?: string;

  @IsOptional()
  @IsString()
  descEn?: string | null;

  @IsOptional()
  @IsArray()
  chips?: string[];

  @IsOptional()
  @IsArray()
  chipsEn?: string[];

  @IsOptional()
  @IsArray()
  productIds?: string[];
}

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(
    @InjectRepository(Category) private readonly categoryRepo: Repository<Category>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  @Get()
  findAll() {
    return this.categoryRepo.find({ order: { sortOrder: 'ASC' } });
  }

  @Get(':key')
  async findOne(@Param('key') key: string) {
    const category = await this.categoryRepo.findOne({
      where: { key },
      relations: ['products'],
    });
    if (!category) throw new NotFoundException(`Category "${key}" not found`);
    return category;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: UpsertCategoryDto) {
    const { productIds, ...fields } = dto;
    const category = this.categoryRepo.create(fields);
    if (productIds?.length) {
      category.products = await this.productRepo.findBy({ id: In(productIds) });
    }
    return this.categoryRepo.save(category);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':key')
  async update(@Param('key') key: string, @Body() dto: Partial<UpsertCategoryDto>) {
    const category = await this.categoryRepo.findOne({ where: { key }, relations: ['products'] });
    if (!category) throw new NotFoundException(`Category "${key}" not found`);
    const { productIds, key: _ignore, ...fields } = dto;
    Object.assign(category, fields);
    if (productIds !== undefined) {
      category.products = productIds.length
        ? await this.productRepo.findBy({ id: In(productIds) })
        : [];
    }
    return this.categoryRepo.save(category);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':key')
  async remove(@Param('key') key: string) {
    await this.categoryRepo.delete({ key });
    return { deleted: true };
  }
}
