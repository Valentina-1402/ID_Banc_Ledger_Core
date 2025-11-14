import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { AuditLogService } from "../audit-log.service";

@Injectable()
export class AuditLogGuard implements CanActivate
{
    constructor(
        private reflector: Reflector,
        private readonly auditService : AuditLogService
    ){}

    canActivate( context: ExecutionContext ): boolean | Promise<boolean> | Observable<boolean> {

        const authType = this.reflector.get<string[]>(
            "authType",
            context.getHandler()
        );

        const auditData = this.reflector.get<string[]>(
            "auditData",
            context.getHandler()
        );

        const request = context.switchToHttp().getRequest();
        request.authType = authType;
        request.auditData = auditData;
        request.auditService = this.auditService;

        return true;
      }
}