import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Goal } from '../entities/goal.entity';
import { GoalDto } from '../dto/goal.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(Goal)
    private readonly goalRepository: Repository<Goal>,
  ) {}

  async findAllByOwner(
    ownerId: string,
    paginationQueryDto: PaginationQueryDto,
  ): Promise<{ goals: Goal[]; total: number }> {
    const { page, limit } = paginationQueryDto;

    const qb = this.goalRepository
      .createQueryBuilder('goal')
      .leftJoinAndSelect('goal.children', 'child')
      .leftJoinAndSelect('child.children', 'subChild')
      .where('goal.ownerId = :ownerId', { ownerId })
      .andWhere('goal.parentId IS NULL')
      // order roots, then children, then sub‐children
      .orderBy('goal.order', 'ASC')
      .addOrderBy('child.order', 'ASC')
      .addOrderBy('subChild.order', 'ASC')
      // pagination on the root‐level entities:
      .skip((page - 1) * limit)
      .take(limit);

    const [goals, total] = await qb.getManyAndCount();
    return { goals, total };
  }

  async create(ownerId: string, goalDto: GoalDto): Promise<Goal> {
    // Validate parentId and enforce max depth = 2 (root → child → sub‐child)
    if (goalDto.parentId) {
      const parent = await this.goalRepository.findOne({
        where: { id: goalDto.parentId },
      });
      if (!parent) {
        throw new BadRequestException('Invalid parentId');
      }
      if (parent.parentId) {
        const grandparent = await this.goalRepository.findOne({
          where: { id: parent.parentId },
        });
        if (grandparent && grandparent.parentId) {
          throw new BadRequestException('Max nesting is 2 levels');
        }
      }
    }

    // Generate publicId if isPublic
    if (goalDto.isPublic && !goalDto.publicId) {
      goalDto.publicId = this.generatePublicId();
    }
    goalDto.order =
      (await this.goalRepository.count({
        where: { ownerId },
      })) + 1;

    const goal = this.goalRepository.create({
      ...goalDto,
      ownerId,
    });
    return this.goalRepository.save(goal);
  }

  async update(
    ownerId: string,
    goalId: string,
    goalDto: GoalDto,
  ): Promise<Goal> {
    // 1) Fetch the existing goal
    const goal = await this.goalRepository.findOne({
      where: { id: goalId },
    });
    if (!goal) {
      throw new NotFoundException('Goal not found');
    }
    if (goal.ownerId !== ownerId) {
      throw new ForbiddenException('Not your goal');
    }

    // 2) Validate new parentId (if provided) for max‐depth = 2
    let effectiveParentId: string | null = goal.parentId; // default to existing parent
    if (goalDto.parentId !== undefined) {
      // The caller wants to set/change parentId
      if (goalDto.parentId) {
        const parent = await this.goalRepository.findOne({
          where: { id: goalDto.parentId },
        });
        if (!parent) {
          throw new BadRequestException('Invalid parentId');
        }
        // If that parent already has a parent, check grandparent
        if (parent.parentId) {
          const grandparent = await this.goalRepository.findOne({
            where: { id: parent.parentId },
          });
          if (grandparent && grandparent.parentId) {
            throw new BadRequestException('Max nesting is 2 levels');
          }
        }
        effectiveParentId = goalDto.parentId;
      } else {
        // ParentId explicitly set to null (making this a root again)
        effectiveParentId = null;
      }
    }

    // 3) If “order” is provided, we must reorder among siblings
    if (goalDto.order !== undefined) {
      // a) Fetch all siblings under the intended parent (including this goal if it’s already there)
      const siblings = await this.goalRepository.find({
        where: {
          ownerId,
          parentId: effectiveParentId, // either the new parentId or old parentId
        },
        order: { order: 'ASC' },
      });

      // b) Remove this goal from siblings list (so we can re‐insert at the new index)
      const withoutMe = siblings.filter((g) => g.id !== goalId);

      // c) Compute zero‐based index = (goalDto.order - 1), then clamp
      let desiredIndex = goalDto.order - 1;
      if (desiredIndex < 0) desiredIndex = 0;
      if (desiredIndex > withoutMe.length) desiredIndex = withoutMe.length;

      // d) Inject this goal into the array at the desired index
      //    But only update its parentId right now; we’ll set its order in step (e)
      goal.parentId = effectiveParentId;
      withoutMe.splice(desiredIndex, 0, goal);

      // e) Reassign “order” for each sibling in turn. ONLY set parentId on the moving goal.
      for (let idx = 0; idx < withoutMe.length; idx++) {
        const sibling = withoutMe[idx];
        sibling.order = idx + 1;

        // If this is our goal, explicitly set parentId. Otherwise, leave parentId untouched.
        if (sibling.id === goalId) {
          sibling.parentId = effectiveParentId;
        }
      }

      // f) Persist everyone’s new order (and this one’s parentId)
      await this.goalRepository.save(withoutMe);

      // g) Remove “order” and “parentId” from goalDto so we don’t overwrite them again below
      delete goalDto.order;
      delete goalDto.parentId;

      // h) Reload this goal so that “goal.order” matches what we just wrote
      const reloaded = await this.goalRepository.findOne({
        where: { id: goalId },
      });
      if (!reloaded) {
        throw new NotFoundException('Goal disappeared during reorder');
      }
      Object.assign(goal, reloaded);
      // Now `goal.order` and `goal.parentId` reflect the database.
    } else if (goalDto.parentId !== undefined) {
      // 4) Special case: parentId changed but no “order” provided.
      //    We’ll simply update parentId on this goal and leave its existing order.
      goal.parentId = effectiveParentId;
      await this.goalRepository.save(goal);
      delete goalDto.parentId;
    }

    // 5) Finally, copy any remaining fields from goalDto (e.g. title/description/isPublic) onto `goal` and save
    Object.assign(goal, goalDto);
    return this.goalRepository.save(goal);
  }

  async delete(goalId: string, ownerId: string): Promise<void> {
    const goal = await this.goalRepository.findOne({
      where: { id: goalId },
    });
    if (!goal) {
      throw new NotFoundException('Goal not found');
    }
    if (goal.ownerId !== ownerId) {
      throw new ForbiddenException('Not your goal');
    }
    await this.goalRepository.delete(goalId);
  }

  async findAllPublic(paginationQueryDto: PaginationQueryDto): Promise<{
    goals: Goal[];
    total: number;
  }> {
    const { page, limit } = paginationQueryDto;
    const [goals, total] = await this.goalRepository.findAndCount({
      where: { isPublic: true },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { goals, total };
  }

  async findByPublicId(publicId: string): Promise<Goal> {
    const goal = await this.goalRepository.findOne({
      where: { publicId, isPublic: true },
    });
    if (!goal) {
      throw new NotFoundException('Public goal not found');
    }
    return goal;
  }

  private generatePublicId(): string {
    return Math.random().toString(36).substring(2, 10);
  }
}
