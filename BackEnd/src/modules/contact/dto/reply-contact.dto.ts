import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/** A reply typed in the admin inbox. The recipient is always the enquirer. */
export class ReplyContactDto {
  @ApiProperty({ required: false, example: 'Re: Enquiry: Project Management' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  subject?: string;

  @ApiProperty() @IsString() @MinLength(2) @MaxLength(20000) body: string;

  @ApiProperty({ required: false, default: true, description: 'Quote the original message under the reply' })
  @IsOptional()
  @IsBoolean()
  includeOriginal?: boolean;
}
