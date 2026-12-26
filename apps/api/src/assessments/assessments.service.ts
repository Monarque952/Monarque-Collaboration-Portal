import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Prisma } from "@prisma/client";
import { SubmitAssessmentDto } from "./dto/submit-assessment.dto";
import { CreateTemplateDto } from "./dto/create-template.dto";

@Injectable()
export class AssessmentsService {
  constructor(private readonly prisma: PrismaService) {}

  createTemplate(dto: CreateTemplateDto) {
    return this.prisma.assessmentTemplate.create({
      data: {
        name: dto.name.trim(),
        domain: dto.domain.trim(),
        level: dto.level?.trim(),
        instructions: dto.instructions.trim(),
        exercises: {
          create: dto.exercises.map((exercise, index) => ({
            title: exercise.title.trim(),
            instructions: exercise.instructions.trim(),
            mode: exercise.mode,
            sortOrder: index,
          })),
        },
      },
      include: { exercises: true },
    });
  }

  async invite(reference: string, templateId: string, expiresAt: Date) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return this.prisma.assessmentInvitation.create({
      data: {
        candidateId: candidate.id,
        templateId,
        expiresAt,
        status: "PENDING",
      },
    });
  }

  async addObservation(
    invitationId: string,
    author: string,
    notes: string,
    score?: number,
  ) {
    const invitation = await this.prisma.assessmentInvitation.findUnique({
      where: { id: invitationId },
      select: { id: true },
    });
    if (!invitation)
      throw new NotFoundException("Invitation d'évaluation introuvable");
    return this.prisma.assessmentObservation.create({
      data: { invitationId, author, notes: notes.trim(), score },
    });
  }

  async updateInvitationStatus(invitationId: string, status: string) {
    const invitation = await this.prisma.assessmentInvitation.findUnique({
      where: { id: invitationId },
      select: { id: true },
    });
    if (!invitation)
      throw new NotFoundException("Invitation d'évaluation introuvable");
    return this.prisma.assessmentInvitation.update({
      where: { id: invitationId },
      data: { status },
      select: { id: true, status: true },
    });
  }

  async listForCandidate(candidateId: string, reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: candidateId, reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    return this.prisma.assessmentInvitation.findMany({
      where: { candidateId: candidate.id },
      select: {
        id: true,
        status: true,
        expiresAt: true,
        template: {
          select: {
            name: true,
            instructions: true,
            exercises: {
              orderBy: { sortOrder: "asc" },
              select: { id: true, title: true, instructions: true, mode: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async submit(
    candidateId: string,
    reference: string,
    invitationId: string,
    dto: SubmitAssessmentDto,
  ) {
    const invitation = await this.prisma.assessmentInvitation.findFirst({
      where: {
        id: invitationId,
        candidateId,
        candidate: { reference },
        status: { in: ["PENDING", "STARTED"] },
        expiresAt: { gt: new Date() },
      },
      select: { id: true, candidateId: true },
    });
    if (!invitation)
      throw new NotFoundException("Invitation d'évaluation introuvable");
    const submission = this.prisma.assessmentSubmission.create({
      data: {
        invitationId: invitation.id,
        content: dto.content?.trim(),
        aiDeclaration: dto.aiDeclaration as Prisma.InputJsonValue,
      },
    });
    const invitationUpdate = this.prisma.assessmentInvitation.update({
      where: { id: invitation.id },
      data: { status: "SUBMITTED" },
    });
    const audit = this.prisma.auditEvent.create({
      data: {
        candidateId: invitation.candidateId,
        eventType: "ASSESSMENT_SUBMITTED",
        metadata: { invitationId: invitation.id },
      },
    });
    const [result] = await this.prisma.$transaction([
      submission,
      invitationUpdate,
      audit,
    ]);
    return result;
  }
}
