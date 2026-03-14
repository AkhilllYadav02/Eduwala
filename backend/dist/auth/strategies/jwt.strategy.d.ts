import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { RolesService } from '../../roles/roles.service';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private configService;
    private rolesService;
    constructor(configService: ConfigService, rolesService: RolesService);
    validate(payload: any): Promise<{
        id: any;
        sub: any;
        email: any;
        role: any;
        permissions: string[];
    }>;
}
export {};
