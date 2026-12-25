import { Body, Controller, Param, Post } from "@nestjs/common";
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
    return this.access.verifyCode(dto.email, dto.code);
  }
}
