import { IntegrationTestService } from 'src/core/testing/integration-test.service';
import { FamilyService } from './family.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseModule } from 'src/core/database/database.module';
import { ConfigModule } from '@nestjs/config';
import { FamilyProvider } from './family.provider';
import { INestApplication } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import FamilyModel from 'src/core/database/models/family.model';
import FamilyUserTypeModel from 'src/core/database/models/family-user-types.model';
import FamilyMemberModel from 'src/core/database/models/family-member.model';

describe('FamilyService', () => {
  let familyService: FamilyService;
  let app: INestApplication;
  const integrationTestService = new IntegrationTestService();

  beforeAll(async () => {
    await integrationTestService.initialize();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        DatabaseModule,
        ConfigModule.forRoot({ isGlobal: true }),
        UserModule,
      ],
      providers: [...FamilyProvider],
    }).compile();

    app = module.createNestApplication();
    familyService = app.get<FamilyService>(FamilyService);
  });

  afterAll(async () => {
    await integrationTestService.cleanUpTestService();
    app.close();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await integrationTestService.cleanAllTables();
  });

  it('should be defined', () => {
    expect(familyService).toBeDefined();
  });

  describe('getFamilyUserTypes', () => {
    it('should fetch at least one of the three user types for a family', async () => {
      // create one user type
      // please run npx sequelize-cli db:seed:all
      // to seed default user types.
      const createRecord = await FamilyUserTypeModel.create({
        typeName: 'Organizer',
        startAge: 18,
        endAge: 150,
      });

      // now we fetch from services
      const userTypes = await familyService.getFamilyUserTypes();

      expect(userTypes).toBeDefined();
      expect(userTypes.exists).toBeTruthy();
      expect(userTypes.family_user_types.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('createFamily', () => {
    it('should successfully create a family', async () => {
      const family = await familyService.createFamilyIfNotExists({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        userId: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      expect(family).toBeDefined();
      expect(family.created).toBeTruthy();
    });
  });

  describe('updateFamily', () => {
    it('should successfully update a family if belong to creator', async () => {
      const creatorId = '5c5758d3-754a-43db-ae67-77c9badafd06';

      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: creatorId,
      });

      // update family
      const familyUpdated = await familyService.updateFamilyIfBelongToCreator({
        familyId: family.id,
        userId: creatorId,
        familyDescription: 'Family description updated successfully',
        familyName: 'The Amadi Family',
      });

      expect(familyUpdated).toBeDefined();
      expect(familyUpdated.updated).toBeTruthy();
    });
  });

  describe('addFamilyMember', () => {
    it('should successfully add an organizer to a family', async () => {
      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      // get organizer id
      const organizer = await FamilyUserTypeModel.create({
        typeName: 'Organizer',
        startAge: 18,
        endAge: 150,
      });

      // data should exists
      expect(organizer).toBeDefined();

      // add member
      const addFamilyMember = await familyService.addFamilyMemberIfFamilyExists(
        {
          familyId: family.id,
          firstName: 'Ifeanyi',
          lastName: 'Amadi',
          userTypeId: organizer?.id ?? '',
          age: 25,
        },
      );

      expect(addFamilyMember).toBeDefined();
      expect(addFamilyMember.created).toBeTruthy();
    });

    it('should successfully add a minor to a family', async () => {
      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      // get minor id
      const minor = await FamilyUserTypeModel.create({
        typeName: 'Minor',
        startAge: 1,
        endAge: 17,
      });

      // data should exists
      expect(minor).toBeDefined();

      // add member
      const addFamilyMember = await familyService.addFamilyMemberIfFamilyExists(
        {
          familyId: family.id,
          firstName: 'Ifeanyi',
          lastName: 'Minor',
          userTypeId: minor?.id ?? '',
          age: 17,
        },
      );

      expect(addFamilyMember).toBeDefined();
      expect(addFamilyMember.created).toBeTruthy();
    });

    it('should successfully add an adult to a family', async () => {
      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      // get adult id
      const adult = await FamilyUserTypeModel.create({
        typeName: 'Adult',
        startAge: 18,
        endAge: 150,
      });

      // data should exists
      expect(adult).toBeDefined();

      // add member
      const addFamilyMember = await familyService.addFamilyMemberIfFamilyExists(
        {
          familyId: family.id,
          firstName: 'Ifeanyi',
          lastName: 'Adult',
          userTypeId: adult?.id ?? '',
          age: 25,
        },
      );

      expect(addFamilyMember).toBeDefined();
      expect(addFamilyMember.created).toBeTruthy();
    });
  });

  describe('getFamilyMember', () => {
    it('should successfully fetch family members if family exists', async () => {
      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      // get organizer id
      const organizer = await FamilyUserTypeModel.create({
        typeName: 'Organizer',
        startAge: 18,
        endAge: 150,
      });

      // add member
      await FamilyMemberModel.create({
        familyId: family.id,
        firstName: 'Ifeanyi',
        lastName: 'Amadi',
        familyUserTypeId: organizer?.id ?? '',
        age: 25,
      });

      // get all members
      const familyMembers = await familyService.getFamilyMembersIfFamilyExists(
        family.id,
      );

      expect(familyMembers).toBeDefined();
      expect(familyMembers.exists).toBeTruthy();
      expect(familyMembers.record.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('deleteFamilyMember', () => {
    it('should successfully hard delete a family member if it exists', async () => {
      const family = await FamilyModel.create({
        familyName: 'Amadi Family',
        familyDescription: 'This is the amadi family',
        createdBy: '5c5758d3-754a-43db-ae67-77c9badafd06',
      });

      // get organizer id
      const organizer = await FamilyUserTypeModel.create({
        typeName: 'Organizer',
        startAge: 18,
        endAge: 150,
      });

      // add member
      const addedMember = await FamilyMemberModel.create({
        familyId: family.id,
        firstName: 'Ifeanyi',
        lastName: 'Amadi',
        familyUserTypeId: organizer?.id ?? '',
        age: 25,
      });

      // delete member
      const memberDeleted = await familyService.hardDeleteFamilyMemberIfExists(
        addedMember.id,
      );

      expect(memberDeleted).toBeDefined();
      expect(memberDeleted.deleted).toBeTruthy();
    });
  });
});
