import { ApiProperty } from "@nestjs/swagger";

type GroupType = {
    start : number;
    end : number;
}

export class FamilyUserTypesResponse
{
    @ApiProperty({ required: true, type: String })
    id : string;

    @ApiProperty({ required: true, type: String })
    type : string;

    @ApiProperty({ required: true })
    group : GroupType;
}