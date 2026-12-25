import { Body, Controller, Delete, Get, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { DraftsService } from "./drafts.service";
import { SaveDraftDto } from "./dto/save-draft.dto";
import {
  clearDraftCookie,
  readDraftToken,
  setDraftCookie,
} from "./draft-cookie";

@Controller("candidate-drafts")
export class DraftsController {
  constructor(private readonly drafts: DraftsService) {}

  @Post()
  async save(
    @Body() dto: SaveDraftDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.drafts.save(
      dto.data,
      dto.remember,
      readDraftToken(request),
    );
    if (result.saved) {
      setDraftCookie(
        response,
        result.token,
        process.env.NODE_ENV === "production",
      );
    } else {
      clearDraftCookie(response, process.env.NODE_ENV === "production");
    }
    return {
      saved: result.saved,
      expiresAt: result.saved ? result.expiresAt : null,
    };
  }

  @Get()
  get(@Req() request: Request) {
    return this.drafts.get(readDraftToken(request));
  }

  @Delete()
  async clear(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.drafts.clear(readDraftToken(request));
    clearDraftCookie(response, process.env.NODE_ENV === "production");
    return result;
  }
}
