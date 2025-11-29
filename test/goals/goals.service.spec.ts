import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GoalsService } from '../../src/modules/goals/services/goals.service';
import { Goal } from '../../src/modules/goals/entities/goal.entity';
import { GoalDto } from '../../src/modules/goals/dto/goal.dto';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { User } from '../../src/modules/auth/entities/user.entity';

describe('GoalsService', () => {
  let service: GoalsService;

  const mockGoalRepository = {
    findAndCount: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    find: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn(),
    })),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GoalsService,
        {
          provide: getRepositoryToken(Goal),
          useValue: mockGoalRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<GoalsService>(GoalsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllByOwner', () => {
    it('should return goals for owner', async () => {
      const ownerId = '1';
      const mockGoals = [{ id: '1', title: 'Test Goal', ownerId }];
      const query = { page: 1, limit: 10 };

      // Set up the mock for the query builder chain
      const getManyAndCountMock = jest.fn().mockResolvedValue([mockGoals, 1]);
      mockGoalRepository.createQueryBuilder.mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: getManyAndCountMock,
      });

      const result = await service.findAllByOwner(ownerId, query);
      expect(result).toEqual({ goals: mockGoals, total: 1 });
    });
  });

  describe('create', () => {
    it('should create a new goal', async () => {
      const ownerId = '1';
      const goalDto: GoalDto = {
        title: 'New Goal',
        description: 'Test Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };
      const mockGoal = { id: '1', ...goalDto, ownerId };

      mockGoalRepository.create.mockReturnValue(mockGoal);
      mockGoalRepository.save.mockResolvedValue(mockGoal);

      const result = await service.create(ownerId, goalDto);
      expect(result).toEqual(mockGoal);
    });

    it('should throw BadRequestException for invalid parentId', async () => {
      const ownerId = '1';
      const goalDto: GoalDto = {
        title: 'New Goal',
        parentId: 'invalid',
        description: 'Test Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };

      mockGoalRepository.findOne.mockResolvedValue(null);

      await expect(service.create(ownerId, goalDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should generate publicId for public goals', async () => {
      const ownerId = '1';
      const goalDto: GoalDto = {
        title: 'New Goal',
        description: 'Test Description',
        deadline: new Date().toISOString(),
        isPublic: true,
        order: 1,
      };

      const mockGoal = {
        id: '1',
        ...goalDto,
        ownerId,
        publicId: 'abc123',
      };

      mockGoalRepository.create.mockReturnValue(mockGoal);
      mockGoalRepository.save.mockResolvedValue(mockGoal);

      const result = await service.create(ownerId, goalDto);
      expect(result).toEqual(mockGoal);
      expect(result.publicId).toBeDefined();
    });

    it('should throw BadRequestException for max nesting level', async () => {
      const ownerId = '1';
      const goalDto: GoalDto = {
        title: 'New Goal',
        parentId: 'parent1',
        description: 'Test Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };

      const parentGoal = {
        id: 'parent1',
        parentId: 'grandparent1',
        ownerId,
      };

      mockGoalRepository.findOne.mockResolvedValue(parentGoal);

      await expect(service.create(ownerId, goalDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('update', () => {
    it('should update an existing goal', async () => {
      const ownerId = '1';
      const goalId = '1';
      const goalDto: GoalDto = {
        title: 'Updated Goal',
        description: 'Updated Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };
      const existingGoal = { id: goalId, ownerId, title: 'Old Title' };
      const updatedGoal = { ...existingGoal, ...goalDto };

      // Mock the repository methods needed for the update operation
      mockGoalRepository.findOne.mockResolvedValueOnce(existingGoal);
      // Mock siblings array for the reordering logic
      mockGoalRepository.find.mockResolvedValueOnce([existingGoal]);
      // Mock the reload of the goal after reordering
      mockGoalRepository.findOne.mockResolvedValueOnce(updatedGoal);
      mockGoalRepository.save.mockResolvedValue(updatedGoal);

      const result = await service.update(ownerId, goalId, goalDto);
      expect(result).toEqual(updatedGoal);
    });

    it('should throw NotFoundException for non-existent goal', async () => {
      const ownerId = '1';
      const goalId = '1';
      const goalDto: GoalDto = {
        title: 'Updated Goal',
        description: 'Updated Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };

      mockGoalRepository.findOne.mockResolvedValue(null);

      await expect(service.update(ownerId, goalId, goalDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException for non-owner', async () => {
      const ownerId = '1';
      const goalId = '1';
      const goalDto: GoalDto = {
        title: 'Updated Goal',
        description: 'Updated Description',
        deadline: new Date().toISOString(),
        isPublic: false,
        order: 1,
      };
      const existingGoal = { id: goalId, ownerId: '2', title: 'Old Title' };

      mockGoalRepository.findOne.mockResolvedValue(existingGoal);

      await expect(service.update(ownerId, goalId, goalDto)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('delete', () => {
    it('should delete a goal', async () => {
      const ownerId = '1';
      const goalId = '1';
      const existingGoal = { id: goalId, ownerId };

      mockGoalRepository.findOne.mockResolvedValue(existingGoal);
      mockGoalRepository.delete.mockResolvedValue(undefined);

      await service.delete(goalId, ownerId);
      expect(mockGoalRepository.delete).toHaveBeenCalledWith(goalId);
    });

    it('should throw NotFoundException for non-existent goal', async () => {
      const ownerId = '1';
      const goalId = '1';

      mockGoalRepository.findOne.mockResolvedValue(null);

      await expect(service.delete(goalId, ownerId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAllPublic', () => {
    it('should return public goals', async () => {
      const mockGoals = [{ id: '1', title: 'Public Goal', isPublic: true }];
      const query = { page: 1, limit: 10 };

      mockGoalRepository.findAndCount.mockResolvedValue([mockGoals, 1]);

      const result = await service.findAllPublic(query);
      expect(result).toEqual({ goals: mockGoals, total: 1 });
    });
  });

  describe('findByPublicId', () => {
    it('should return a public goal by id', async () => {
      const publicId = 'abc123';
      const mockGoal = {
        id: '1',
        title: 'Public Goal',
        publicId,
        isPublic: true,
      };

      mockGoalRepository.findOne.mockResolvedValue(mockGoal);

      const result = await service.findByPublicId(publicId);
      expect(result).toEqual(mockGoal);
    });

    it('should throw NotFoundException for non-existent public goal', async () => {
      const publicId = 'abc123';

      mockGoalRepository.findOne.mockResolvedValue(null);

      await expect(service.findByPublicId(publicId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
