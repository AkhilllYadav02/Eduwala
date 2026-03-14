import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class Admin2FAGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
