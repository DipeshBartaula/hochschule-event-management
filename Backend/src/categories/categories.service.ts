import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoriesQueryDto } from './dto/categories-query.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) { }

  async create(createCategoryDto: CreateCategoryDto) {
    const existing = await this.prisma.category.findFirst({
      where: {
        name: {
          equals: createCategoryDto.name,
        },
      },
    });

    if (existing) {
      throw new BadRequestException('Category with this name already exists');
    }
    return this.prisma.category.create({
      data: {
        name: createCategoryDto.name,
      },
    });
  }

  async findAll(query: CategoriesQueryDto = {}) {
    const { page = 1, pageSize = 10 } = query;
    const skip = (page - 1) * pageSize;

    const [total, data] = await Promise.all([
      this.prisma.category.count(),
      this.prisma.category.findMany({
        skip,
        take: pageSize,
        orderBy: { name: 'asc' },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { category_id: id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({
      where: { category_id: id },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return this.prisma.category.update({
      where: { category_id: id },
      data: {
        name: updateCategoryDto.name,
      },
    });
  }

  async remove(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { category_id: id },
    });

    const eventsWithCategory = await this.prisma.event.count({
      where: { category_id: id },
    });

    if (eventsWithCategory > 0) {
      throw new ForbiddenException(
        'Cannot delete category assigned to existing events',
      );
    }

    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return this.prisma.category.delete({
      where: { category_id: id },
    });
  }
}
