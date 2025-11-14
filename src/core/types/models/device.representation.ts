import { Request } from 'express';


export type DeviceRepresentation = {
  deviceId: string;
};

export type RequestWithDevice = Request & {
  device: DeviceRepresentation;
};
