import { ApiProperty } from "@nestjs/swagger";
import FamilyModel from "src/core/database/models/family.model";

export class UpdateFamilyResponse
{
    @ApiProperty({ required: true, type: Boolean })
    updated : boolean;

    @ApiProperty({ required: true, type: FamilyModel })
    record : FamilyModel;

    @ApiProperty({ required: true, type: String })
    id : string;

    @ApiProperty({ required: true })
    changes : string[];
}