import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Product, ProductCat } from '../../entities';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  findAll(
    @Query('collection') collection?: string,
    @Query('cat') cat?: ProductCat | 'all',
    @Query('chip') chip?: string,
    @Query('brands') brands?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('minRating') minRating?: string,
    @Query('inShowroom') inShowroom?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: 'pop' | 'asc' | 'desc' | 'rate',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll({
      collection,
      cat,
      chip,
      brands,
      maxPrice: maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : undefined,
      minRating: minRating !== undefined && minRating !== '' ? Number(minRating) : undefined,
      inShowroom: inShowroom === 'true' ? true : undefined,
      search,
      sort,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 24,
    });
  }

  @Get('best-sellers')
  findBestSellers(@Query('cat') cat?: string) {
    return this.service.findBestSellers(cat);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: Partial<Product> & { categoryKeys?: string[] }) {
    return this.service.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<Product> & { categoryKeys?: string[] }) {
    return this.service.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
