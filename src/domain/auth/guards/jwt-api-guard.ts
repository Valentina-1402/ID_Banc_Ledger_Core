import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import BlacklistedTokenModel from 'src/core/database/models/blacklisted-tokens.model';

@Injectable()
export class JwtApiKeyAuthGuard
  extends AuthGuard(['jwt', 'api-key'])
  implements CanActivate
{
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (process.env.NODE_ENV !== 'production') return true;
    if (request.headers.authorization) {
      const token = request.headers.authorization.split(' ')[1];
      if (token) {
        BlacklistedTokenModel.findOne({
          where: {
            token,
          },
        })
          .then((result) => {
            if (result) {
              return false;
            }
            return true;
          })
          .catch((err) => {
            console.log(err.message);
            return false;
          });
      }
    }
    return false;
  }
}
