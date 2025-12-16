import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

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

  findAll() {
    return this.prisma.category.findMany();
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
