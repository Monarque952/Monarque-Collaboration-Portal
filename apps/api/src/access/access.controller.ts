import {
  Body,
  Controller,
  Headers,
  Param,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { CandidateAccessService } from "./candidate-access.service";
import { RequestAccessCodeDto } from "./dto/request-access-code.dto";
import { VerifyAccessCodeDto } from "./dto/verify-access-code.dto";

@Controller("candidates")
export class AccessController {
  constructor(private readonly access: CandidateAccessService) {}

  @Post(":reference/access/request")
  requestCode(
    @Param("reference") reference: string,
    @Body() dto: RequestAccessCodeDto,
  ) {
    return this.access.requestCode(reference, dto.email);
  }

  @Post("access/verify")
  verifyCode(@Body() dto: VerifyAccessCodeDto) {
    return this.access.verifyCode(dto.reference, dto.email, dto.code);
  }

  @Post("access/revoke")
  revoke(@Headers("authorization") authorization?: string) {
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException("Session requise");
    return this.access.revoke(token);
  }
}
