import { ApiProperty } from "@nestjs/swagger";


export class LocationRepresentation {
    @ApiProperty()
    id: string;
  
    @ApiProperty()
    name: string;
  
    @ApiProperty()
    organizationId: string;
  
    @ApiProperty()
    parentOrganizationId: string;
  
    @ApiProperty()
    phone: string;
  
    @ApiProperty()
    state: string;
  
    @ApiProperty()
    address: string;

    @ApiProperty()
    email: string;
  }

interface ListLocationRepresentationResponse {
    data: LocationRepresentation[];
    vector: number;
    total: number;
  }

export class LocationsResponseDTO {
    @ApiProperty({ type: [LocationRepresentation] })
    list: {data: LocationRepresentation[], includes: object};
  
    @ApiProperty({ type: Number })
    total: number;
  
    @ApiProperty({ type: Number })
    vector: number;
  
    constructor(data: ListLocationRepresentationResponse) {
      this.list = {data: data.data, includes: {}};
      this.total = data.total;
      this.vector = data.vector;
    }
  }