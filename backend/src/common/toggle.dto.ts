import { IsIn } from 'class-validator';

export class ToggleDto {
  @IsIn(['0', '1'])
  is_active: '0' | '1';
}
