import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { GoalsService } from '../services/goals.service';
import { GoalDto } from '../dto/goal.dto';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { OryAuthGuard } from 'src/ory/ory-auth.guard';
import { Goal } from '../entities/goal.entity';
import { PaginatedResponse } from 'src/common/interfaces/paginated-response.dto';

@ApiTags('Goals')
@Controller()
@ApiBearerAuth()
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @ApiBearerAuth()
  @Get('goals')
  @UseGuards(OryAuthGuard)
  @ApiOperation({ summary: "List authenticated user's goals" })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getGoals(
    @Req() req: any,
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<Goal>> {
    const user = req.user;
    const { goals, total } = await this.goalsService.findAllByOwner(
      user.id ?? user.sub,
      query,
    );
    return {
      data: goals,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
        hasPreviousPage: query.page > 1,
        hasNextPage: query.page < Math.ceil(total / query.limit),
      },
    };
  }

  @ApiBearerAuth()
  @Post('goals')
  @UseGuards(OryAuthGuard)
  @ApiOperation({ summary: 'Create a goal' })
  async createGoal(@Req() req: any, @Body() goalDto: GoalDto) {
    const user = req.user;
    return this.goalsService.create(user.id ?? user.sub, goalDto);
  }

  @ApiBearerAuth()
  @Put('goals/:id')
  @UseGuards(OryAuthGuard)
  @ApiOperation({ summary: 'Update a goal' })
  async updateGoal(
    @Req() req: any,
    @Param('id') id: string,
    @Body() goalDto: GoalDto,
  ) {
    const user = req.user;
    return this.goalsService.update(user.id ?? user.sub, id, goalDto);
  }

  @ApiBearerAuth()
  @Delete('goals/:id')
  @UseGuards(OryAuthGuard)
  @ApiOperation({ summary: 'Delete a goal' })
  async deleteGoal(@Req() req: any, @Param('id') id: string) {
    const user = req.user;
    return this.goalsService.delete(id, user.id ?? user.sub);
  }

  @Get('public-goals')
  @ApiOperation({ summary: 'List all public goals' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getPublicGoals(
    @Query() query: PaginationQueryDto,
  ): Promise<PaginatedResponse<Goal>> {
    const { goals, total } = await this.goalsService.findAllPublic(query);
    return {
      data: goals,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
        hasPreviousPage: query.page > 1,
        hasNextPage: query.page < Math.ceil(total / query.limit),
      },
    };
  }

  @Get('public-goals/:publicId')
  @ApiOperation({ summary: 'View a shared public goal by URL' })
  async getPublicGoalById(@Param('publicId') publicId: string) {
    return this.goalsService.findByPublicId(publicId);
  }
}
