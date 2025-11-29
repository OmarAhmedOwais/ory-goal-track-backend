import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GoalsController } from '../../src/modules/goals/controllers/goals.controller';
import { GoalsService } from '../../src/modules/goals/services/goals.service';
import { GoalDto } from '../../src/modules/goals/dto/goal.dto';
import { User } from '../../src/modules/auth/entities/user.entity';
import { PaginationQueryDto } from '../../src/common/dto/pagination-query.dto';

describe('GoalsController', () => {
  let controller: GoalsController;

  const mockGoalsService = {
    findAllByOwner: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findAllPublic: jest.fn(),
    findByPublicId: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    isActive: true,
  } as User;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GoalsController],
      providers: [
        {
          provide: GoalsService,
          useValue: mockGoalsService,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    controller = module.get<GoalsController>(GoalsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getGoals', () => {
    it('should return user goals', async () => {
      const mockServiceReturn = {
        goals: [
          {
            id: '1',
            title: 'Test Goal',
            description: 'Test Description',
            deadline: new Date().toISOString(),
            isPublic: false,
            order: 1,
            ownerId: mockUser.id,
          },
        ],
        total: 1,
      };
      const query: PaginationQueryDto = { page: 1, limit: 10 };

      mockGoalsService.findAllByOwner.mockResolvedValueOnce(mockServiceReturn);

      const result = await controller.getGoals(mockUser, query);
      expect(result).toEqual({
        data: mockServiceReturn.goals,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      });
      expect(mockGoalsService.findAllByOwner).toHaveBeenCalledWith(
        mockUser.id,
        query,
      );
    });
  });

  describe('createGoal', () => {
    it('should create a new goal', async () => {
      const goalDto: GoalDto = {
        title: 'New Goal',
        description: 'Test Description',
        isPublic: false,
        order: 1,
        deadline: new Date().toISOString(),
      };
      const mockGoal = { id: '1', ...goalDto, ownerId: mockUser.id };

      mockGoalsService.create.mockResolvedValue(mockGoal);

      const result = await controller.createGoal(mockUser, goalDto);
      expect(result).toEqual(mockGoal);
      expect(mockGoalsService.create).toHaveBeenCalledWith(
        mockUser.id,
        goalDto,
      );
    });
  });

  describe('updateGoal', () => {
    it('should update an existing goal', async () => {
      const goalId = '1';
      const goalDto: GoalDto = {
        title: 'Updated Goal',
        description: 'Updated Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };
      const mockGoal = { id: goalId, ...goalDto, ownerId: mockUser.id };

      mockGoalsService.update.mockResolvedValue(mockGoal);

      const result = await controller.updateGoal(mockUser, goalId, goalDto);
      expect(result).toEqual(mockGoal);
      expect(mockGoalsService.update).toHaveBeenCalledWith(
        mockUser.id,
        goalId,
        goalDto,
      );
    });
  });

  describe('deleteGoal', () => {
    it('should delete a goal', async () => {
      const goalId = '1';
      mockGoalsService.delete.mockResolvedValue(undefined);

      await controller.deleteGoal(mockUser, goalId);
      expect(mockGoalsService.delete).toHaveBeenCalledWith(goalId, mockUser.id);
    });
  });

  describe('getPublicGoals', () => {
    it('should return public goals', async () => {
      const mockServiceReturn = {
        goals: [
          {
            id: '1',
            title: 'Public Goal',
            isPublic: true,
            description: 'Public Description',
            deadline: new Date().toISOString(),
            order: 1,
            ownerId: '1',
          },
        ],
        total: 1,
      };
      const query: PaginationQueryDto = { page: 1, limit: 10 };

      mockGoalsService.findAllPublic.mockResolvedValueOnce(mockServiceReturn);

      const result = await controller.getPublicGoals(query);
      expect(result).toEqual({
        data: mockServiceReturn.goals,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      });
      expect(mockGoalsService.findAllPublic).toHaveBeenCalledWith(query);
    });
  });

  describe('getPublicGoalById', () => {
    it('should return a public goal by id', async () => {
      const publicId = 'abc123';
      const mockGoal = {
        id: '1',
        title: 'Public Goal',
        publicId,
        isPublic: true,
        description: 'Public Description',
        deadline: new Date().toISOString(),
        order: 1,
        ownerId: '1',
      };

      mockGoalsService.findByPublicId.mockResolvedValue(mockGoal);

      const result = await controller.getPublicGoalById(publicId);
      expect(result).toEqual(mockGoal);
      expect(mockGoalsService.findByPublicId).toHaveBeenCalledWith(publicId);
    });
  });
});
