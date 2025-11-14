import { Inject, Injectable } from "@nestjs/common";
import { APP_REPOSITORIES } from "src/core/constants";
import { SchoolablePaySchoolRepository } from "src/core/database/repositories/schoolable-pay/schoolable-pay-schools.repo";
import { AppInputException } from "src/core/exceptions";
import { AccessLocationsService } from "src/domain/access-locations/access-locations.service";
import { CreateSchoolablePayBusinessLocationDto } from "../dto/schoolablepay.shared.dto";
import { UpdateAccessLocationDTO } from "src/domain/access-locations/dto/update-access-locations.dto";

@Injectable()
export class SchoolableAccessLocationsService {
    constructor(
        private accessLocationService: AccessLocationsService,
        @Inject(APP_REPOSITORIES.SCHOOLABLEPAY_SCHOOLS)
        private readonly schoolRepository: SchoolablePaySchoolRepository,
    ) {}

    async getAccessLocation(schoolId: string, accessLocationId: string) {
        const orgId = await this.getSchoolOrgId(schoolId);
        return await this.accessLocationService.getAccessLocation(orgId, accessLocationId);
    }

    async getAccessLocations(schoolId: string) {
        const orgId = await this.getSchoolOrgId(schoolId);
        return await this.accessLocationService.getAccessLocations(orgId);
    }

    async createAccessLocation(params: CreateSchoolablePayBusinessLocationDto, schoolId: string) {
        const orgId = await this.getSchoolOrgId(schoolId);
        return await this.accessLocationService.createAccessLocation({
            name: params.name,
            businessId: orgId
        });
    }

    async updateAccessLocation(params: UpdateAccessLocationDTO, accessLocationId: string, schoolId: string) {
        const orgId = await this.getSchoolOrgId(schoolId);
        return await this.accessLocationService.updateAccessLocation(params, accessLocationId, orgId);
    }

    async deleteAccessLocation(accessLocationId: string, schoolId: string) {
        const orgId = await this.getSchoolOrgId(schoolId);
        return await this.accessLocationService.deleteAccessLocation(orgId, accessLocationId);
    }

    private async getSchoolOrgId(schoolId: string) {
        const school = await this.schoolRepository.findByPk(schoolId);
        if (!school) throw new AppInputException('School not found');
        return school.orgId;
    }
}