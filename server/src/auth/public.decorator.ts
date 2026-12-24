import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Lets a route be used without logging in. Every other route needs a login. */
export const Public = () => SetMetadata(IS_PUBLIC, true);
