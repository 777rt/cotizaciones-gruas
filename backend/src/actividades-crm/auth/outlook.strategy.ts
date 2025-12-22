import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-microsoft';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OutlookStrategy extends PassportStrategy(Strategy, 'windowslive') {
    constructor(private configService: ConfigService) {
        super({
            clientID: configService.get<string>('OUTLOOK_CLIENT_ID') || 'PLACEHOLDER_CLIENTID',
            clientSecret: configService.get<string>('OUTLOOK_CLIENT_SECRET') || 'PLACEHOLDER_CLIENTSECRET',
            callbackURL: configService.get<string>('OUTLOOK_CALLBACK_URL') || 'http://localhost:3000/api/v1/actividades-crm/auth/outlook/callback',
            scope: ['user.read', 'calendars.readwrite'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any, done: Function): Promise<any> {
        const { emails, name, photos } = profile;
        const user = {
            email: emails && emails[0] ? emails[0].value : null,
            firstName: name ? name.givenName : null,
            lastName: name ? name.familyName : null,
            picture: photos && photos[0] ? photos[0].value : null,
            accessToken,
            refreshToken,
        };
        done(null, user);
    }
}
